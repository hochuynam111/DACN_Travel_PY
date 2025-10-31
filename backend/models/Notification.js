const { pool } = require('../config/db');

class Notification {
  static async createNotification(userId, message) {
    const connection = await pool.getConnection();
    try {
      const [result] = await connection.execute(
        'INSERT INTO notifications (user_id, message) VALUES (?, ?)',
        [userId, message]
      );
      return result.insertId;
    } finally {
      connection.release();
    }
  }

  static async getNotificationsByUser(userId) {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC',
        [userId]
      );
      return rows;
    } finally {
      connection.release();
    }
  }

  // static async markAsRead(notificationId) {

  //   const connection = await pool.getConnection();
  //   try {

  //     console.log(`[Model] Chuẩn bị cập nhật is_read=TRUE cho ID: ${notificationId}`);

  //     await connection.execute(
  //       'UPDATE notifications SET is_read = TRUE WHERE id = ?',
  //       [notificationId]
  //     );
  //     console.log('[Model] Kết quả cập nhật từ database:', result);

  //   } finally {
  //     connection.release();
  //   }
  // }

  static async markAsRead(notificationId) {
    const connection = await pool.getConnection();
    try {
        console.log(`[Model] Chuẩn bị cập nhật is_read=TRUE cho ID: ${notificationId}`);

        // ✅ SỬA LỖI Ở ĐÂY: Thêm "const [result] =" ở đầu dòng
        // Điều này sẽ tạo ra biến `result` để hứng kết quả từ database
        const [result] = await connection.execute(
            'UPDATE notifications SET is_read = TRUE WHERE id = ?',
            [notificationId]
        );

        // Bây giờ dòng log này sẽ hoạt động chính xác
        console.log('[Model] Kết quả cập nhật từ database:', result);

    } catch (error) {
        // Thêm log lỗi ở đây để bắt các lỗi từ DB
        console.error("Lỗi khi thực thi câu lệnh UPDATE trong model:", error);
        throw error; // Ném lỗi ra để controller có thể bắt
    } finally {
        connection.release();
    }
  }

  static async deleteNotification(notificationId) {
    const connection = await pool.getConnection();
    try {
        console.log(`[Model] Chuẩn bị xóa Notification ID: ${notificationId}`);
        const [result] = await connection.execute(
            'DELETE FROM notifications WHERE id = ?',
            [notificationId]
        );
        console.log('[Model] Kết quả xóa từ database:', result);
        // Trả về số dòng đã bị ảnh hưởng (sẽ là 1 nếu thành công)
        return result.affectedRows;
    } catch (error) {
        console.error("Lỗi khi thực thi câu lệnh DELETE trong model:", error);
        throw error;
    } finally {
        connection.release();
    }
}


}

module.exports = Notification;