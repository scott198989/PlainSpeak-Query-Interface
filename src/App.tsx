import { useEffect, useState, useCallback } from 'react';
import { Header, QueryInput, ChatArea, Sidebar } from '@/components';
import { useQueryStore } from '@/store/queryStore';
import { initDatabase, queryToObjects, executeQuery } from '@/lib/database';
import { generateData, getDataStats } from '@/lib/dataGenerator';
import { translateToSQL, cacheQueryResult } from '@/lib/nlToSql';

function App() {
  const { messages, isLoading, isDbReady, addMessage, setLoading, setDbReady } =
    useQueryStore();
  const [dbStats, setDbStats] = useState({
    runs: 0,
    downtimes: 0,
    defects: 0,
    operators: 0,
    machines: 0,
  });

  useEffect(() => {
    async function initializeDatabase() {
      try {
        await initDatabase();
        await generateData();
        setDbReady(true);

        // Get stats after data is generated
        const stats = await getDataStats();
        setDbStats(stats);

        addMessage({
          type: 'system',
          content:
            'Database initialized with 30 days of manufacturing data. Ask me anything about production runs, downtime, quality defects, operators, or machines!',
        });
      } catch (error) {
        console.error('Failed to initialize database:', error);
        addMessage({
          type: 'error',
          content: `Failed to initialize database: ${error instanceof Error ? error.message : 'Unknown error'}`,
        });
      }
    }

    initializeDatabase();
  }, [addMessage, setDbReady]);

  const handleQuery = useCallback(
    async (query: string) => {
      const startTime = performance.now();

      addMessage({
        type: 'user',
        content: query,
      });

      setLoading(true);

      try {
        const response = await translateToSQL(query);
        const processingTime = Math.round(performance.now() - startTime);

        if (!response.sql) {
          // Handle cases where no SQL was generated (unclear query)
          let errorContent = response.explanation || "I couldn't understand that query.";

          if (response.clarificationNeeded) {
            errorContent += `\n\n${response.clarificationNeeded}`;
          }

          if (response.suggestedQueries && response.suggestedQueries.length > 0) {
            errorContent += '\n\nTry one of these:\n• ' + response.suggestedQueries.join('\n• ');
          }

          addMessage({
            type: 'assistant',
            content: errorContent,
            processingTime,
          });
          return;
        }

        // Execute the SQL
        try {
          const { columns } = executeQuery(response.sql);
          const data = queryToObjects(response.sql);

          // Cache the result
          cacheQueryResult(query, response.sql, data, columns);

          let explanation = response.explanation;
          if (data.length === 0) {
            explanation += '\n\nNo results found for this query.';
          } else {
            explanation += `\n\nFound ${data.length} result${data.length === 1 ? '' : 's'}.`;
          }

          addMessage({
            type: 'assistant',
            content: explanation,
            sql: response.sql,
            data,
            columns,
            processingTime,
            cached: response.explanation === 'Retrieved from cache',
          });
        } catch (sqlError) {
          // SQL execution error
          addMessage({
            type: 'error',
            content: `SQL Error: ${sqlError instanceof Error ? sqlError.message : 'Unknown error'}\n\nGenerated SQL:\n${response.sql}`,
            sql: response.sql,
            processingTime,
          });
        }
      } catch (error) {
        const processingTime = Math.round(performance.now() - startTime);

        let errorMessage = 'An error occurred while processing your query.';

        if (error instanceof Error) {
          if (error.message.includes('Rate limit')) {
            errorMessage = error.message;
          } else if (error.message.includes('API')) {
            errorMessage = 'Unable to connect to the translation service. Please check your API configuration.';
          } else {
            errorMessage = error.message;
          }
        }

        addMessage({
          type: 'error',
          content: errorMessage,
          processingTime,
        });
      } finally {
        setLoading(false);
      }
    },
    [addMessage, setLoading]
  );

  const handleSampleQuery = useCallback(
    (query: string) => {
      if (!isLoading && isDbReady) {
        handleQuery(query);
      }
    },
    [handleQuery, isLoading, isDbReady]
  );

  return (
    <div className="h-screen flex flex-col bg-slate-950 text-slate-100">
      <Header dbStats={dbStats} isDbReady={isDbReady} />

      <div className="flex-1 flex overflow-hidden">
        <main className="flex-1 flex flex-col min-w-0">
          <ChatArea messages={messages} isLoading={isLoading} />

          <div className="p-4 border-t border-slate-800 bg-slate-900">
            <QueryInput
              onSubmit={handleQuery}
              isLoading={isLoading}
              disabled={!isDbReady}
            />
          </div>
        </main>

        <Sidebar onQueryClick={handleSampleQuery} disabled={isLoading || !isDbReady} />
      </div>
    </div>
  );
}

export default App;
