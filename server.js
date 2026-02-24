const dotenv = require("dotenv").config();
const express = require("express")
const mongoose = require("mongoose")
const cookieParser = require("cookie-parser")
const Role = require("./model/roles.js")
const Comment = require("./model/comments.js")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const { authMiddleware, authorizeRole } = require("./middleware/auth.js")
const User = require("./model/user.js")
const Ticket = require("./model/tickets.js")
const app = express();
app.use(express.json());
app.use(cookieParser());

const connectionString = 'mongodb+srv://swayamjoshi:bIorI1scJCkrS555@api.dnn4iui.mongodb.net/?appName=api';
require("node:dns/promises").setServers(["1.1.1.1", "8.8.8.8"]);
mongoose.connect(connectionString).then(() => {
    console.log('Connected to MongoDB');
}).catch((err) => {
    console.error('Error connecting to MongoDB:', err);
});
app.post("/roles", async (req,res)=>{
    try{
        const role = await Role.create(req.body);
        res.status(200).json(role);
    }
    catch (e){
        res.status(500).json({message:e.message});
    }
})
app.post("/signup", async (req, res) => {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);

    const user = await User.create({
      name: req.body.name,
      email: req.body.email,
      password: hashedPassword,
        role_id: req.body.role_id,
    });

    res.status(201).json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
app.post("/login", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user)
      return res.status(400).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(
      req.body.password,
      user.password
    );

    if (!isMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id, role_id: user.role_id },
      process.env.SECRET_KEY || "GG"
    );
    res.cookie("token", token, { httpOnly: true });   

    res.json({ message: "Login successful" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});






app.get("/users", authMiddleware, authorizeRole(9), async (req, res) => {
  try {
    //print current users role_id
    console.log("Current user's role_id:", req.user.role_id);
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


app.post("/users", authMiddleware, authorizeRole(9), async (req, res) => {
  try {
        console.log("Current user's role_id:", req.user.role_id);

    const hashedPassword = await bcrypt.hash(req.body.password, 10);

    const user = await User.create({
      name: req.body.name,
      email: req.body.email,
      password: hashedPassword,
      role_id: req.body.role_id,
    });

    res.status(201).json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/tickets", authMiddleware, async (req, res) => {
    try {
        const ticket = await Ticket.create({
            title: req.body.title,
            description: req.body.description,
            priority: req.body.priority,
            created_by: req.user.id,
        });
        res.status(201).json(ticket);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});
app.get("/tickets", authMiddleware, async (req, res) => {
    try{
        if(req.user.role_id === 9 || req.body.assignedto==req.user.id ){
        const tickets = await Ticket.find({created_by: req.user.id});
        res.json(tickets);
        }
        else{
            res.status(403).json({ message: "Only MANAgGER can accesas this resource" });
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
})

app.patch("/tickets/:id/assign",authMiddleware, async (req, res) => {
    try {
        if(req.body.role_id === 9 || req.body.role_id === 12){
        const ticket = await Ticket.findByIdAndUpdate(
            req.params.id,
            { assigned_to: req.body.assigned_to },
            { new: true }
        );
        if (!ticket) {
            return res.status(404).json({ message: "Tickwet not found" });
        }
        res.json(ticket);}
        else{
            res.status(403).json({ message: "Only MANAqGER and SUPPORT can access this resource" });
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});
app.patch("/tickets/:id/status",authMiddleware, async (req, res) => {
    try {
        if(req.body.role_id === 9 || req.body.role_id === 12){
        const ticket = await Ticket.findByIdAndUpdate(
            req.params.id,
            { status: req.body.status },
            { new: true }
        );
        if (!ticket) {
            return res.status(404).json({ message: "Ticket nowt found" });
        }
        res.json(ticket);}
        else{
            res.status(403).json({ message: "Only MAwNAGER and SUwPPORT can access this resource" });
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.delete("/tickets/:id",authMiddleware, async (req, res) => {
    try {
        if(req.body.role_id === 9){
        const ticket = await Ticket.findByIdAndDelete(req.params.id);
        if (!ticket) {

            return res.status(404).json({ message: "Ticket not found" });
        }
        res.json({ message: "Ticket deleted" });}
    else{
        res.status(403).json({ message: "Only MANAGER can access this resource" });
    }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }});
    
app.post("/tickets/:id/comments", authMiddleware, async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id);
        
        if (!ticket) {
            return res.status(404).json({ message: "Ticket not found" });
        }

        if (req.user.role_id === 9 || ticket.assigned_to === req.user.id || req.body.user_id === req.user.id) {
            const comment = await Comment.create({
                ticket_id: req.params.id,
                user_id: req.user.id,
                comment: req.body.comment,
            });
            res.status(201).json(comment);
        } else {
            res.status(403).json({ message: "You are not authorized to comment on this ticket" });
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});
app.get("/tickets/:id/comments", authMiddleware, async (req, res) => {
    try {
        
        const ticket = await Ticket.findById(req.params.id);    
        if (!ticket) {
            return res.status(404).json({ message: "Ticket not found" });
        }
        if (req.user.role_id === 9 || ticket.assigned_to === req.user.id || req.body.user_id === req.user.id) {
        const comments = await Comment.find({ ticket_id: req.params.id });
        res.json(comments);
        } else {
            res.status(403).json({ message: "You are not authorized to view comments on this ticket" });
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.patch("/comments/:id", authMiddleware, async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);  
        if (!comment) {
            return res.status(404).json({ message: "Comment not found" });
        }
        if (req.user.role_id === 9||comment.user_id === req.user.id) {
            const updatedComment = await Comment.findByIdAndUpdate(
                req.params.id,
                { comment: req.body.comment },
                { new: true }
            );
            res.json(updatedComment);
        } else {
            res.status(403).json({ message: "You are not authorized to update this comment" });
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.delete("/comments/:id", authMiddleware, async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);
        if (!comment) {
            return res.status(404).json({ message: "Comment not found" });
        }   
        if (req.user.role_id === 9||comment.user_id === req.user.id) {
            await Comment.findByIdAndDelete(req.params.id);
            res.json({ message: "Comment deleted" });
        } else {
            res.status(403).json({ message: "You are not authorized to delete this comment" });
        }   
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});
app.listen(3000, () => {
    console.log('Server is running on port 3000');
});