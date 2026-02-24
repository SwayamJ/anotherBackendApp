const mongoose = require("mongoose");
const AutoIncrementID = require("@typegoose/auto-increment").AutoIncrementID;

const roleSchema = new mongoose.Schema({
  _id: { type: Number }, 
  name: {
    type: String,
    enum: ['MANAGER', 'SUPPORT', 'USER'],
    required: true
  }
}, {
  timestamps: true,
  
});

roleSchema.plugin(AutoIncrementID, {
  field: '_id',
  incrementBy: 1,
  startAt: 1
});

const Role = mongoose.model('Role', roleSchema);
module.exports = Role;   