const express = require("express");
const axios = require("axios");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());

app.get("/pincode-check", async (req, res) => {

  try {

    const pincode = req.query.pincode;

    if (!pincode) {

      return res.status(400).json({
        available: false
      });

    }

    const pickupPincode = "110041";

    const response = await axios.get(
      "https://apiv2.shiprocket.in/v1/external/courier/serviceability/",
      {
        params: {
          pickup_postcode: pickupPincode,
          delivery_postcode: pincode,
          cod: 1,
          weight: 0.5
        },

        headers: {
          Authorization: "Bearer " + process.env.SHIPROCKET_TOKEN
        }
      }
    );

    const couriers =
      response.data.data.available_courier_companies;

    if (!couriers || couriers.length === 0) {

      return res.json({
        available: false
      });

    }

    const courier = couriers[0];

    res.json({
      available: true,
      estimated_days: courier.estimated_delivery_days,
      courier_name: courier.courier_name,
      cod: courier.cod
    });

  }

  catch (error) {

    console.log(
      error.response?.data || error.message
    );

    res.status(500).json({
      available: false
    });

  }

});

app.listen(3000, () => {

  console.log("Server Running");

});
