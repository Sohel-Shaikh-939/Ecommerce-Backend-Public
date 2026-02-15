const nodemailer = require("nodemailer");

exports.sendContactMail = async (data) => {

  const transporter = nodemailer.createTransport({
    service: "gmail",
    host: "smtp.gmail.com",
    port: 465,
    secure: false,
    auth: {
      user: process.env.MAIL,
      pass: process.env.PASS,
    },
  });

  const mailOptions = {
    from: {
      name: "Ecommerce Support",
      address: process.env.MAIL,
    },
    to: process.env.ADMIN_MAIL, // list of receivers
    subject: "User Feedback", // Subject line
    text: `${data.name} ${data.subject} ${data.email}${data.message}`, // plain text body
    html: `<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>User Feedback</title>
    <style> 
        .main{
            height: 100vh;
            width 100%;
            display: flex;
            flex-direction: column;
            justify-content: space-evenly;
            align-items: center;
            background-color: black;
            color: white;
        }
    </style>
</head>

<body>
    <div class="main">
        <div>Name :- ${data.name} </div>
        <div>Subject :- ${data.subject}</div>
        <div>Email :- ${data.email}</div>
        <div>Message :- ${data.message}</div>
    </div>
</body>

</html>`, // html body
  };

  const sendMail = async (transporter, mailOptions) => {
    try {
      await transporter.sendMail(mailOptions);
      return true;
    } catch (err) {
      console.log(err);
      return false;
    }
  };
  return await sendMail(transporter, mailOptions);
};
