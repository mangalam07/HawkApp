import SQLite from 'react-native-sqlite-storage';

// Function to get data from SQLite
export const GetDataSQlite = async () => {
  // Open the database
  const db = SQLite.openDatabase({ name: 'cyberhaqwApp.db', location: 'default' });

  // Return a promise that resolves with the fetched data
  return new Promise(resolve => {
    db.transaction(tx => {
      tx.executeSql(
        'SELECT * FROM Users',
        [],
        (tx, results) => {
          let details = [];
          for (let i = 0; i < results.rows.length; i++) {
            details.push(results.rows.item(i));
          }
          resolve(details); // Resolve with the fetched data
        },
        (tx, error) => {
          resolve([]); // Reject the promise if there’s an error
        },
      );
    });
  });
};
