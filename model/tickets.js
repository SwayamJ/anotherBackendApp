const mongoose = require("mongoose");
const AutoIncrementID = require("@typegoose/auto-increment").AutoIncrementID;

const ticketSchema = new mongoose.Schema({
    _id: { type: Number },
    title:{
        type:String,
    },
    description:{
        type:String,
    },
    status:{
        type: String,
        enum: ['OPEN','IN_PROGRESS','RESOLVED','CLOSED'],
        default: 'OPEN'
    
    },
    priority:{
        type: String,
        enum: ['LOW','MEDIUM','HIGH'],
    },
    created_by:{
        type:Number,

    },
    assigned_to:{
        type:Number,
        default:null
    }

},{
timestamps:true
}
        )
ticketSchema.plugin(AutoIncrementID, {
  field: '_id',
  incrementBy: 1,
  startAt: 1
});

const Ticket = mongoose.model('Ticket', ticketSchema);
module.exports = Ticket; 