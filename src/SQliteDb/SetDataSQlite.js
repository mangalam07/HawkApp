import SQLite from 'react-native-sqlite-storage';

export const SetDataSQlite = async (details, SetDataStatus) => {
  const db = SQLite.openDatabase({ name: 'cyberhaqwApp.db', location: 'default' });

  // Helper: Get next available Id
  const getAvailableId = async () => {
    return new Promise((resolve, reject) => {
      db.transaction(txn => {
        txn.executeSql(
          `SELECT MIN(Id + 1) AS availableId
           FROM Users u
           WHERE NOT EXISTS (SELECT 1 FROM Users WHERE Id = u.Id + 1)`,
          [],
          (tx, results) => {
            const availableId = results.rows.length > 0 ? results.rows.item(0).availableId : null;
            resolve(availableId || 1);
          },
          (tx, error) => {
            console.error('Error finding available Id:', error);
            reject(error);
          }
        );
      });
    });
  };

  // Helper: Add column if missing
  const addColumnIfNotExists = async (tableName, columnName, columnType) => {
    return new Promise((resolve, reject) => {
      db.transaction(txn => {
        txn.executeSql(
          `PRAGMA table_info(${tableName})`,
          [],
          (tx, result) => {
            const columnExists = Array.from({ length: result.rows.length })
              .map((_, i) => result.rows.item(i).name)
              .includes(columnName);

            if (!columnExists) {
              txn.executeSql(
                `ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnType}`,
                [],
                () => {
                  // console.log(`Column '${columnName}' added to ${tableName}`);
                  resolve();
                },
                (tx, error) => {
                  // console.error(`Error adding column '${columnName}':`, error);
                  reject(error);
                }
              );
            } else {
              // console.log(`Column '${columnName}' already exists in ${tableName}`);
              resolve();
            }
          },
          (tx, error) => {
            console.error('Error fetching table info:', error);
            reject(error);
          }
        );
      });
    });
  };

  // Step 1: Create table if not exists
  try {
    await new Promise((resolve, reject) => {
      db.transaction(txn => {
        txn.executeSql(
          `CREATE TABLE IF NOT EXISTS Users (
            Id INTEGER PRIMARY KEY AUTOINCREMENT,
            device_id TEXT,
            username TEXT,
            location_text TEXT,
            latitude TEXT,
            longitude TEXT,
            violation_types TEXT,
            roi TEXT,
            timestamp TEXT,
            license_plate_number TEXT,
            composite_image_path TEXT,
            composite_original_image TEXT,
            challan_status TEXT,
            rejection_reason TEXT,
            Status TEXT
          )`,
          [],
          (tx, result) => {
            console.log('DB TABLE CREATED or already exists');
            resolve(result);
          },
          (tx, error) => {
            console.error("Error creating table 'Users': ", error);
            reject(error);
          }
        );
      });
    });
  } catch (error) {
    console.error('Error in createTable:', error);
  }

  // Step 2: Ensure all required columns exist
  const requiredColumns = [
    { name: 'device_id', type: 'TEXT' },
    { name: 'username', type: 'TEXT' },
    { name: 'location_text', type: 'TEXT' },
    { name: 'latitude', type: 'TEXT' },
    { name: 'longitude', type: 'TEXT' },
    { name: 'violation_types', type: 'TEXT' },
    { name: 'roi', type: 'TEXT' },
    { name: 'timestamp', type: 'TEXT' },
    { name: 'license_plate_number', type: 'TEXT' },
    { name: 'composite_image_path', type: 'TEXT' },
    { name: 'composite_original_image', type: 'TEXT' },
    { name: 'challan_status', type: 'TEXT' },
    { name: 'rejection_reason', type: 'TEXT' },
    { name: 'Status', type: 'TEXT' },
  ];

  try {
    for (const col of requiredColumns) {
      await addColumnIfNotExists('Users', col.name, col.type);
    }
  } catch (error) {
    console.error('Error ensuring columns:', error);
  }

  // Step 3: Insert Data
  const {
    device_id,
    username,
    location_text,
    latitude,
    longitude,
    violation_types,
    roi,
    timestamp,
    license_plate_number,
    composite_image_path,
    composite_original_image,
    challan_status = 'New',
    rejection_reason,
  } = details;

  try {
    const availableId = await getAvailableId();

    await new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          `INSERT INTO Users
           (Id, device_id, username, location_text, latitude, longitude, violation_types, roi, timestamp, license_plate_number, composite_image_path,composite_original_image, challan_status, rejection_reason)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
          [
            availableId,
            device_id,
            username,
            location_text,
            latitude,
            longitude,
            violation_types,
            roi,
            timestamp,
            license_plate_number,
            composite_image_path,
            composite_original_image,
            challan_status,
            rejection_reason,
          ],
          (tx, results) => {
            if (results.rowsAffected > 0) {
              console.log('DATA ADDED SUCCESSFULLY!');
              SetDataStatus(true);
              resolve();
            } else {
              console.log('No rows affected while inserting.');
              SetDataStatus(false);
              resolve();
            }
          },
          (tx, error) => {
            console.error('Error inserting user details', error);
            SetDataStatus(false);
            reject(error);
          }
        );
      });
    });
  } catch (error) {
    console.error('Error inserting data:', error);
    SetDataStatus(false);
  }
};
