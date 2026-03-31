const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// 🔴 MongoDB Atlas URL yaha daalna
mongoose.connect("YOUR_MONGODB_URL", {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// ================== MODELS ==================

const User = mongoose.model("User", {
  username: String,
  coins: { type: Number, default: 1000 }
});

const Match = mongoose.model("Match", {
  team1: String,
  team2: String,
  odds1: Number,
  odds2: Number
});

// ================== ROUTES ==================

// 🟢 LOGIN / REGISTER
app.post("/login", async (req, res) => {
  try {
    let user = await User.findOne({ username: req.body.username });

    if (!user) {
      user = new User({ username: req.body.username });
      await user.save();
    }

    res.json(user);
  } catch (err) {
    res.status(500).send("Error");
  }
});

// 🟢 GET USER
app.get("/user/:name", async (req, res) => {
  const user = await User.findOne({ username: req.params.name });
  res.json(user);
});

// 🟢 ADD MATCH (ADMIN)
app.post("/admin/add-match", async (req, res) => {
  try {
    const match = new Match(req.body);
    await match.save();
    res.send("Match Added");
  } catch {
    res.status(500).send("Error adding match");
  }
});

// 🟢 GET MATCHES
app.get("/matches", async (req, res) => {
  const data = await Match.find();
  res.json(data);
});

// 🟢 BET SYSTEM
app.post("/bet", async (req, res) => {
  const { username, amount, win } = req.body;

  let user = await User.findOne({ username });

  if (!user) return res.send("User not found");

  if (win) user.coins += amount;
  else user.coins -= amount;

  await user.save();

  res.json(user);
});

// ================== SERVER ==================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log("Server running on port " + PORT));