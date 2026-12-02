const mongoose = require('mongoose')
const _ = require('underscore')

const setBody = (body) => _.escape(body).trim()

const PasteSchema = new mongoose.Schema({
  body: {
    type: String,
    required: true,
    trim: true,
    set: setBody,
  },
  owner: {
    type: mongoose.Schema.ObjectId,
    required: true,
    ref: 'Account'
  },
  public: {
    type: Boolean,
    required: true,
    default: false
  },
  createdDate: {
    type: Date,
    default: Date.now
  },
  updatedDate: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: {
    createdAt: 'createdDate',
    updatedAt: 'updatedDate'
  }
})

PasteSchema.statics.toAPI = (doc) => ({
  id: doc._id.toString(),
  body: doc.body,
  public: doc.public,
  createdDate: doc.createdDate,
  updatedDate: doc.updatedDate
})

const PasteModel = mongoose.model('Paste', PasteSchema)
module.exports = PasteModel