const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'anhtuan167203@gmail.com',
    pass: 'ugnh dgyf hgqv drwv'
  }
});

const guiEmailKhoiPhuc = async (emailNguoiNhan, token) => {
  const resetLink = `http://localhost:5173/reset-password?token=${token}`;

  const mailOptions = {
    from: '"Diễn đàn DATN" <anhtuan167203@gmail.com>',
    to: emailNguoiNhan,
    subject: 'Yêu cầu khôi phục mật khẩu',
    html: `
      <h3>Xin chào,</h3>
      <p>Bạn nhận được email này vì bạn (hoặc ai đó) đã yêu cầu đặt lại mật khẩu cho tài khoản của mình.</p>
      <p>Vui lòng nhấp vào liên kết bên dưới để hoàn tất quá trình:</p>
      <a href="${resetLink}" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Đặt lại mật khẩu</a>
      <p>Hoặc copy link này: ${resetLink}</p>
      <p>Liên kết này sẽ hết hạn sau 1 giờ.</p>
      <p>Nếu bạn không yêu cầu, vui lòng bỏ qua email này.</p>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Đã gửi mail khôi phục tới ${emailNguoiNhan}`);
    return true;
  } catch (error) {
    console.error("Lỗi gửi mail:", error);
    return false;
  }
};

module.exports = { guiEmailKhoiPhuc };