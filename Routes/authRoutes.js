const jwt = require("jsonwebtoken");
const { userModel } = require("../Database/database");
const { sendOtpMail, verifyOtp, generateJWT } = require("../Controller/authFunctions");
const { LocalStorage } = require("node-localstorage");
const localstorage = new LocalStorage("./scratch");
const bcrypt = require('bcrypt');

exports.login = async (req, res) => {
  try {
    const user = await userModel.findOne({email: req.body.email});

    if (!user) {
      return res.json({error: "User Does Not Exist!"})
    }
     
    const passwordCorrect = await bcrypt.compare(req.body.password, user.password);

    if (passwordCorrect) {
      return res.json({auth: await generateJWT(req.body.email) })
    } else {
      res.json({error: "Wrong Password"})
    }

  } catch (err) {
    console.log(err);
    res.json({error: "Something Went Wrong"});
  }
};

exports.register = async (req, res) => {
    try {
      const user = await userModel.findOne({ email: req.body.email });
      if (user) return res.json({ error: "User Already Exist" });

      const otpSent = await sendOtpMail(req.body.email,   "Registeration OTP");
    if (otpSent) {
        res.json({status : "OTP Sent"})
    } else {
        res.json({error : "Something Went Wrong"})
    }
  } catch (error) {
    console.log(error);
    res.json({ error: "Internal Server Error !" });
  }
};

exports.registerOtpVerify = async (req, res) => {
    try {
      const hash = await bcrypt.hash(req.body.password, 5);

      if (verifyOtp(req.body.email, req.body.otp)) {
        const user = await userModel.create({
          email: req.body.email,
          password: hash,
        });
        await user.save();
        res.json({status: "User Created Successfully", auth: await generateJWT(req.body.email)});
      } else {
        res.json({error: "Wrong OTP"});
      }
    } catch (error) {
      console.log(error)
      res.json({error: "Internal Server Error"});
    }
}

exports.auth = async (req, res) => {
 let data;
    try {
      data = await jwt.verify(
        req.headers.authorization,
        process.env.JWT_SECRET,
        (err) => {
          if (err) {
            return false;
          }
          return true;
        }
      );

      if (data) {
        return res.json({ auth: true });
      }
      res.json({ auth: false });
    } catch (err) {
      console.log(err)
      res.json({ auth: false });
    }
}


exports.isAuthenticated = async (req, res, next) => {
    try {
      const data = await jwt.verify(
        req.headers.authorization,
        process.env.JWT_SECRET,
        (err, decoded) => {
          if(!err) return decoded;
          return "";
        }
      );

      const user = await userModel.findOne({email: data.email});

      if (!user) {
        return res.json({auth: false})
      } else {
        req.email = user.email;
        next();
      }
      
     } catch (err) {
      console.log(err);
      res.json({auth: false})
     }
}