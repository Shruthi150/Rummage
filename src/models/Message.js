const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  participants: [{ 
    type: String, 
    required: true,
    index: true 
  }],
  sender: { 
    type: String, 
    required: true 
  },
  content: { 
    type: String, 
    required: true 
  },
  timestamp: { 
    type: Date, 
    default: Date.now 
  }
});

// Create a compound index for faster fetching of conversation history
messageSchema.index({ participants: 1, timestamp: -1 });

module.exports = mongoose.model('Message', messageSchema);
