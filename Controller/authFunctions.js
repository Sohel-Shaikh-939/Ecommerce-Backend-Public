const nodemailer = require("nodemailer");
const {userModel} = require("../Database/database");
const { LocalStorage } = require("node-localstorage");
const localstorage = new LocalStorage("./scratch");
const jwt = require("jsonwebtoken");

exports.sendOtpMail = async (mail, subject) => {

    const otp = Math.floor(Math.random() * 900000) + 100000;
    localstorage.setItem(mail, otp);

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
      to: mail, // list of receivers
      subject: subject, // Subject line
      text: `Valid for 1m only  ${otp}`, // plain text body
      html: `<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>OTP Email</title>
    <style>
        .main {
            height: 300px;
            width: 100%;
            padding: 50px 0;
            background-color: black;
            color: white;
            font-family: Arial, sans-serif;
            text-align: center;
        }

        .heading {
            font-size: large;
            font-weight: 600;
            text-align: center;
            color: white;
            text-align: center;
            padding: 40px 0;
        }

        .otp-container {
            height: 50px;
            width: 50%;
            margin-top: auto;
            background-color: black;
            border: 2px solid orange;
            border-radius: 8px;
            display: inline-block;
        }
    </style>
</head>

<body>
    <div class="main">
        <div class="heading">OTP Valid For 1 Minute Only</div>
        <div class="otp-container">
            <p>OTP: <span style="font-weight: bold; font-size: 18px; color: orange;">${otp}</span></p>
        </div>
    </div>
</body>

</html>`, // html body
    };

    const sendMail = async (transporter, mailOptions) => {
      try {
        await transporter.sendMail(mailOptions);
        
        setTimeout(() => {
            localstorage.removeItem(mail)
        }, 60000);

        return true;
      } catch (err) {
        console.log(err)
        return false;
      }
    };
   return await sendMail(transporter, mailOptions);

  }


exports.verifyOtp = (mail, otp) => {
  return  localstorage.getItem(mail) === otp;
}



exports.generateJWT = async (mail) => {
   return await jwt.sign({ email: mail }, process.env.JWT_SECRET, {
     expiresIn: "24h",
   });
}