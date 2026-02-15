const nodemailer = require("nodemailer");

exports.sendBillMail = async (mail, data, count, deliveryDate) => {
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
    subject: "Bill Summary", // Subject line
    text: `Bill`, // plain text body
    html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Order Confirmation</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background-size: cover;
            background-position: center;
            margin: 0;
            padding: 0;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
        }
        .overlay {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(255, 255, 255, 0.9);
            z-index: 1;
        }
        .container {
            background-color: #fff;
            border-radius: 8px;
            box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
            padding: 40px;
            text-align: center;
            max-width: 600px;
            z-index: 2;
        }
        h1 {
            color: #333;
            margin-bottom: 20px;
            font-size: 36px;
        }
        p {
            color: #666;
            margin-bottom: 20px;
            font-size: 18px;
            line-height: 1.6;
        }

        .order-details {
            text-align: left;
            margin-top: 30px;
            border-top: 1px solid #ddd;
            padding-top: 30px;
        }
        .order-details p {
            margin: 10px 0;
            font-size: 16px;
            color: #555;
        }
        .accent-text {
            color: #3498db;
            font-weight: bold;
        }
        .thank-message {
            margin-top: 30px;
            font-size: 20px;
            color: #444;
        }
    </style>
</head>
<body>
    <div class="overlay"></div>
    <div class="container">
        <h1>Thank You for Your Order!</h1>
        <p class="thank-message">We are thrilled to have you as our customer and hope you enjoy your purchase.</p>
        <p>We appreciate your business. Your order details are below:</p>
        <div class="order-details">
            <p><span class="accent-text">Order Number:</span> #${count}</p>
            <p><span class="accent-text">Date:</span> ${new Date().toDateString()}</p>
            
            <p><span class="accent-text">Total:</span> $${data.total}</p>
            <p><span class="accent-text">Payment Method:</span> ${data.payment}</p>
            <p><span class="accent-text">Shipping Address:</span> ${data.country} ${data.state} ${data.city} ${data.street} ${data.pincode}</p>
          <p><span class="accent-text">Delivery Date:</span> ${deliveryDate}</p>
        </div>
        <p class="thank-message">If you have any questions or concerns regarding your order, feel free to contact us.</p>
    </div>
</body>
</html>
`,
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

