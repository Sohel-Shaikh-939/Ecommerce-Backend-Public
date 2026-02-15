const { type } = require('express/lib/response');
const mongoose = require('mongoose');
const {Schema} = mongoose;

 
const connectDB = async() => {
  // await mongoose.connect(process.env.MONGO_URL);
  await mongoose.connect("mongodb://127.0.0.1:27017/Ecommerce");

  console.log("Database connected");
};
connectDB().catch((err) => console.log("connect err" + err));

const productSchema = new Schema({
  productName: String,
  gender: String,
  img: String,
  originalPrice: Number,
  currentPrice: Number,
  color: [String],
  rating: Number,
  quantity: {
    type: Number,
    default: 1,
  },
}); 


const userSchema = new Schema({
  name: {
    type: String,
  },
  username: {
    type: String,
    unique: true,
  },
  email: {
    type: String,
    unique: true,
    required: true,
    validate: {
      validator: function (v) {
        return /\b[A-Za-z0-9._%+-]+@gmail\.com\b/.test(v);
      },
      message: (props) => `${props.value} is not a valid email`,
    },
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
  },
  bagItems: {
    type: [
      {
        _id: String,
        productName: String,
        gender: String,
        img: String,
        originalPrice: Number,
        currentPrice: Number,
        color: [String],
        rating: Number,
        quantity: {
          type: Number,
        },
      },
    ],
  },
  date: {
    type: Date,
    default: Date.now(),
  },
  img: {
    type: String,
    default: "new-user-pp.jpg"
  }
});

userSchema.pre("save", async function (next) {
  try {
    if (this.isNew) {
      const count = await this.constructor.countDocuments();
      this.name = `User${count + 1}`;

    async function username(){
      const randomString = Math.random().toString(36).substring(2, 10);
      const user = await mongoose.model('user').findOne({ username: randomString })
          if (user) {
            return username();
          }
          return randomString;
      } 

      this.username = await username();
      
    }
    next();
  } catch (error) {
    next(error);
  }
});

const subscribersSchema = new Schema({
  email: {
    type: String,
    unique: true,
    required: true,
  }
})

const orderCountSchema = new Schema({
  count: {
    type: Number,
  }
})

exports.orderCountModel = mongoose.model('orderCount',orderCountSchema);
exports.subscribersModel = mongoose.model('subscriber', subscribersSchema);
exports.homeProductModel = mongoose.model('homeitem', productSchema);
exports.allProductsModel = mongoose.model('allitem',productSchema);
exports.userModel = mongoose.model('user', userSchema);