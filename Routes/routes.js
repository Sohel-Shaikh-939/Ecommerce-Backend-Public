const { sendBillMail } = require("../Controller/billMail");
const {
  homeProductModel,
  allProductsModel,
  userModel,
  orderCountModel,
  bagItemsModel
} = require("../Database/database");


exports.homeProducts = async (req, res) => {
    try {
       const data = await homeProductModel.find();
       res.json(data);
    } catch (err) {
      console.log(err);
      res.json([]);
    }
};

exports.everyThing = async (req, res) => {
  
  switch (req.query.prod) {
    case "Everything":
       allProducts = await allProductsModel
        .find()
        .skip(+req.query.page * 6)
        .limit(6);
       count = await allProductsModel.countDocuments();
      res.json({ allProducts, count });
      break;

    case "Men":
       allProducts = await allProductsModel
         .find({ gender: "Men" })
         .skip(+req.query.page * 6)
         .limit(6);
       count = await allProductsModel.countDocuments({ gender: "Men" });
      res.json({ allProducts, count });
      break;

    case "Women":
       allProducts = await allProductsModel
         .find({ gender: "Women" })
         .skip(+req.query.page * 6)
         .limit(6);
       count = await allProductsModel.countDocuments({ gender: "Women" });
      res.json({ allProducts, count });
      break;

      default : res.json({})
      break;
  }
  
}

exports.sort = async (req, res) => {

  switch (req.query.prod) {
    case "Everything":
       allProducts = await allProductsModel
        .find()
        .sort({currentPrice: +req.query.sort})
        .skip(+req.query.page * 6)
        .limit(6);
       count = await allProductsModel.countDocuments();
      res.json({ allProducts, count });
      break;

    case "Men":
       allProducts = await allProductsModel
         .find({ gender: "Men" })
         .sort({ currentPrice: +req.query.sort })
         .skip(+req.query.page * 6)
         .limit(6);
       count = await allProductsModel.countDocuments({ gender: "Men" });
      res.json({ allProducts, count });
      break;

    case "Women":
       allProducts = await allProductsModel
         .find({ gender: "Women" })
         .sort({ currentPrice: +req.query.sort })
         .skip(+req.query.page * 6)
         .limit(6);
       count = await allProductsModel.countDocuments({ gender: "Women" });
      res.json({ allProducts, count });
      break;

      default : res.json({})
      break;
  }
}

exports.customSort = async (req, res) => {
        switch (req.query.prod) {
          case "Everything":
            allProducts = await allProductsModel
              .find({
                currentPrice: {
                  $gte: +req.query.min,
                  $lte: +req.query.max
                }
              })
              .skip(+req.query.page * 6)
              .limit(6);
            count = await allProductsModel.countDocuments({
              currentPrice: {
                $gte: +req.query.min,
                $lte: +req.query.max,
              },
            });
            res.json({ allProducts, count });
            break;

          case "Men":
            allProducts = await allProductsModel
              .find({ gender: "Men" })
              .skip(+req.query.page * 6)
              .limit(6);
            count = await allProductsModel.countDocuments({ gender: "Men" });
            res.json({ allProducts, count });
            break;

          case "Women":
            allProducts = await allProductsModel
              .find({ gender: "Women" })
              .skip(+req.query.page * 6)
              .limit(6);
            count = await allProductsModel.countDocuments({ gender: "Women" });
            res.json({ allProducts, count });
            break;

          default:
            res.json({});
            break;
        }
}

exports.addBagItem = async (req, res) => {
        try {
          const user = await userModel.findOne({ email: req.email });

          const itemFound = user.bagItems.find(
            (item) => item._id == req.body._id
          );

          if (itemFound) {
            itemFound.quantity += 1;
            user.save();
            res.json({ data: itemFound , auth: true});
          } else {
            user.bagItems.push(req.body);
            user.save();
            res.json({ data: req.body , auth: true});
          }
        } catch (err) {
          console.log(err);
          res.json({auth: false})
        }
}

exports.removeBagItem = async (req, res) => {
          try {
            const user = await userModel.findOne({email: req.email});
            const newArr = user.bagItems.filter( item => item._id !== req.body.id);
            user.bagItems = newArr;
            user.save();
            res.json({status: true});
          } catch (err) {
            console.log(err)
            res.json({status: false});
          }
} 

exports.search = async (req, res) => {
  const regex = new RegExp(req.query.search, "i");
  let products;
  if (req.query.prod === "Everything") {
    products = await allProductsModel.find({
        productName: { $regex: regex },
    });
    count = await allProductsModel.countDocuments({
        productName: { $regex: regex },
    });
  } else {
    products = await allProductsModel.find({
        productName: { $regex: regex },
        gender: req.query.prod,
  });
    count = await allProductsModel.countDocuments({
        productName: { $regex: regex },
        gender: req.query.prod
  });
  }
  res.json({ products , count});
}

exports.cartUpdate = async (req, res) => {

    try {
      const user = await userModel.findOne({email: req.email});

      req.body.forEach( ele => {
         const itemToUpdate = user.bagItems.find( item => item._id === ele._id)

         if (itemToUpdate) {
            itemToUpdate.quantity = ele.quantity;
            ;
         }
      });
      await user.save();
      res.json({status: true});
      
    } catch (err) {
      console.log(err);
      res.json({status: false})
    }
}

exports.order = async (req, res) => {
    try {
      const user  = await userModel.findOne({email: req.email})
      user.bagItems = [];
      await user.save();
      const count = await orderCountModel.findOne();
      count.count += 1;
      count.save();

      const today = new Date();
      let nextWeek = new Date(today);
      nextWeek.setDate(today.getDate() + 7);
      const nextWeekString = nextWeek.toDateString();
      
      res.sendStatus(200);
      await sendBillMail(req.email, req.body, count.count, nextWeekString)
    } catch (err) {
      console.log(err);
      res.json({})
    }
}

