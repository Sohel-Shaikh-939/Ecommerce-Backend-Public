const express = require('express');
const app = express();
const multer = require('multer');
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const {
  homeProducts,
  everyThing,
  sort,
  customSort,
  addBagItem,
  removeBagItem,
  search,
  cartUpdate,
  order,  
} = require("./Routes/routes");

const { login, register, registerOtpVerify, auth, isAuthenticated } = require("./Routes/authRoutes");

const {
  updateProfile,
  profilePicture,
  profile,
  subscribe,
  contact,
} = require("./Routes/userRoutes");

 const storage = multer.diskStorage({
   destination: function (req, file, cb) {
     cb(null, "./Upload/User");
   },
   filename: function (req, file, cb) {
    const filename = req.email.split("@")[0] + "." + file.originalname.split(".")[1]
     cb(null, filename);
   },
 });

const upload = multer({ storage: storage });
 
app.use(express.static("./dist"));
app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, "/Upload")));
app.use( (req, res, next) => {
  console.log(req.url);
  next();
} )
app.get("/homeProducts", upload.array(), homeProducts);
app.get("/Products/EveryThing", upload.array(), everyThing);
app.get("/Sort", upload.array(), sort);
app.get("/CustomSort", upload.array(), customSort);
app.get("/Search", upload.array(), search);
app.get("/Auth", upload.array(), auth);
app.get("/User/Profile", upload.array(), isAuthenticated, profile);
app.get("/ProfilePicture/:img", upload.array(), profilePicture);

app.post("/AddBagItem", upload.array(), isAuthenticated, addBagItem);
app.post("/Order", upload.array(), isAuthenticated, isAuthenticated, order);
app.post("/Login", upload.array(), login);
app.post("/Register", upload.array(), register);
app.post("/RegisterOtpVerify", upload.array(), registerOtpVerify);
app.post("/Subscribe", upload.array(), subscribe);
app.post("/Contact", upload.array(), isAuthenticated, contact);
app.post("/UpdateProfile", isAuthenticated, upload.single('profilePic'), updateProfile);

app.patch("/RemoveBag", upload.array(), isAuthenticated, removeBagItem);
app.patch("/CartUpdate", upload.array(), isAuthenticated, cartUpdate);

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname + "/dist/index.html"));
});

app.listen(8080, () => {
  console.log(`server started [ ${new Date().toDateString()} ] [${new Date().toLocaleTimeString()}]`);
})

exports.rootPath = __dirname;