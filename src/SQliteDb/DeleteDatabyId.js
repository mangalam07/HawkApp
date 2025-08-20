import SQLite from 'react-native-sqlite-storage';

export const DeleteDatabyId = async userId => {
  const db = SQLite.openDatabase({name: 'cyberhaqwApp.db', location: 'default'});

  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        'DELETE FROM Users WHERE id = ?',
        [userId],
        (tx, results) => {
          // console.log('Rows affected:', results.rowsAffected);
          if (results.rowsAffected > 0) {
            resolve('User deleted successfully', results.rowsAffected);
          } else {
            reject('No user found with the given id');
          }
        },
        (tx, error) => {
          console.error('Error deleting user:', error);
          reject(error);
        },
      );
    });
  });
};
