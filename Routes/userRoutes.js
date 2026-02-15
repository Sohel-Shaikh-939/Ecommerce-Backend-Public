const path = require('path');
const fs = require('fs');
const  rootPath  = require("../index");
const { userModel, subscribersModel } = require("../Database/database");
const { sendContactMail } = require('../Controller/contactMail');

exports.updateProfile = async (req, res) => {
    try {
      const user = await userModel.findOne({email: req.email});
      const randomString = Math.random().toString(36).substring(2, 10);
      const imgName = req.email.split("@")[0] + "." + randomString +".jpg";
      
      if (req.file) {
        user.img = imgName;
      }

      if (!req.body.name.length > 0) {
         await user.save();
         return res.json({error: "name is too short"})
      } else {
         user.name = req.body.name;
      }

      if (await userModel.findOne({username: req.body.username, email: { $ne: req.email }})) {
        await user.save();
        return res.json({error: "username already exist"})
      } else {
        user.username = req.body.username;
      }

      await user.save()
      res.json({status: true});
    } catch (err) {
      console.log(err);
    }
}

exports.profilePicture = async (req, res) => {
  
  try {
    let p;
    if (req.params.img === "new-user-pp.jpg") {
      p = await path.join(
      rootPath.rootPath + `/Upload/Default/${req.params.img}`
    );
    } else {
      const name = req.params.img.split(".")[0];
      const ext = req.params.img.split(".")[2];
      let imgName = name + "." + ext;
      p = await path.join(
        rootPath.rootPath + `/Upload/User/${imgName}`
      );
    }
    res.sendFile(p);
  } catch (err) {
    console.log(err)
    res.json({})
  }

}


exports.profile = async (req, res) => {
  try {
    const user = await userModel.findOne({ email: req.email });
    res.json({ bagItems: user.bagItems, name: user.name, username: user.username, img: user.img, status: true });
  } catch (err) {
    console.log(err);
    res.json({ status: false });
  }
};


exports.subscribe = async (req, res) => {
  try {
    const user = await subscribersModel.findOne({email: req.body.email});

    if (!user) {
      await subscribersModel.create({
        email: req.body.email,
      })
      return res.json({data: "Subscribed successfully"});
    }
    res.json({data: "Already Subscribed"});
  } catch (err) {
    console.log(err)
    res.json({data: "Something Went Wrong !"})
  }
}

exports.contact = async (req, res) => {
  try {
    await sendContactMail(req.body);
    res.json({})
  } catch (err) {
    console.log(err);
    res.json({})
  }
}