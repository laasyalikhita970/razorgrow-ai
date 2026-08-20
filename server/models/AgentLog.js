const mongoose = require('mongoose');

const agentLogSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      index: true,
    },
    userQuery: {
      type: String,
      default: '',
    },
    aiReasoning: {
      type: String,
      required: true,
    },
    actionType: {
      type: String,
      enum: ['recommendation', 'upsell', 'checkout_draft', 'payment_verify', 'payment_failed'],
      required: true,
      index: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    status: {
      type: String,
      default: 'success',
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('AgentLog', agentLogSchema);
