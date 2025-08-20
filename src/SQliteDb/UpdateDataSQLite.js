import SQLite from 'react-native-sqlite-storage';

export const UpdateDataSQLite = async (Id, updatedDetails, setUpdateStatus) => {

    const db = SQLite.openDatabase({ name: 'cyberhaqwApp.db', location: 'default' });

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
        challan_status,
        rejection_reason,
    } = updatedDetails;
    try {
        await db.transaction(tx => {
            tx.executeSql(
                `UPDATE Users
         SET device_id = ?, username = ?, location_text = ?, latitude = ?, longitude = ?, violation_types = ?, roi = ?, timestamp = ?, license_plate_number = ?, composite_image_path = ?, composite_original_image = ?, challan_status = ?, rejection_reason = ?
         WHERE Id = ?`,
                [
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
                    Id
                ],
                (tx, results) => {
                    if (results.rowsAffected > 0) {
                        console.log(`Record with ID ${Id} updated successfully.`);
                        setUpdateStatus(true);
                    } else {
                        console.log(`No record found with Id ${Id}.`);
                        setUpdateStatus(false);
                    }
                },
                (tx, error) => {
                    console.error('Error updating record:', error);
                    setUpdateStatus(false);
                }
            );
        });
    } catch (error) {
        console.error('Transaction error while updating data:', error);
        setUpdateStatus(false);
    }
};
