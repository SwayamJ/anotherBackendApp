const mongoose = require("mongoose")
const AutoIncrementID = require("@typegoose/auto-increment").AutoIncrementID
var userSchema = new mongoose.Schema({
    
    _id: { type: Number },
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    password:{
        type:String,
        required:true
    },
    role_id:{
        type:Number,
        ref:"Role",
        required:true
    }
},
{
    timestamps:true
})
userSchema.plugin(AutoIncrementID, {
  field: '_id',
  incrementBy: 1,
  startAt: 1
});
const User = mongoose.model('User', userSchema);
module.exports = User;