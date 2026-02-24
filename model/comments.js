const Comments = require("mongoose");
const AutoIncrementID = require("@typegoose/auto-increment").AutoIncrementID;

const commentSchema = new Comments.Schema({
    _id: { type: Number },
    ticket_id:{
        type:Number,
        ref:"Ticket",
        required:true
    },
    user_id:{
        type:Number,
        ref:"User",
        required:true
    },
    comment:{
        type:String,
        required:true
    }},{
        timestamps:true
    })
commentSchema.plugin(AutoIncrementID, {
  field: '_id',
  incrementBy: 1,
  startAt: 1
});
const Comment = Comments.model('Comment', commentSchema);
module.exports = Comment;