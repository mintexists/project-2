const models = require('../models')
const Paste = models.Paste;

const pasterPage = async (req, res) => {
  return res.render('app')
}

const getPastes = async (req, res) => {
  try {
    const query = {owner: req.session.account._id}
    const docs = await Paste.find(query).select('_id body public createdDate updatedDate').lean().exec()

    return res.json({pastes: docs})
  } catch (err) {
    console.log(err)
    return res.status(500).json({error: 'error retrieving pastes!'})
  }
}

const singlePaste = async (req, res) => {
  try {
    const query = {_id: req.params.pasteID, public: true}
    const doc = await Paste.findOne(query).select('_id body public createdDate updatedDate').lean().exec()

    if (!doc) {
      throw new Error('could not find doc')
    }

    return res.send(doc)
  } catch (err) {
    console.log(err)
    return res.status(500).json({error: 'error retrieving paste!'})
  }
};

const makePaste = async (req, res) => {
  if (!req.body.body) {
    return res.status(400).json({ error: 'Body is required!'})
  }

  const pasteData = {
    body: req.body.body,
    public: req.body.public,
    owner: req.session.account._id
  }

  try {
    const pasteCount = await Paste.countDocuments({owner: req.session.account._id})
    if (pasteCount > req.session.account.pasteLimit) {
      return res.status(500).json({ error: 'Paste Limit Reached' })
    }
  } catch (err) {
    console.log(err)
    return res.status(500).json({ error: 'An error occurred making paste!' })
  }

  try {
    const newPaste = new Paste(pasteData)
    await newPaste.save()
    // return res.json({ redirect: '/maker' })
    return res.status(201).json(newPaste.toObject())
  } catch (err) {
    console.log(err)
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Paste already exists!' })
    }
    return res.status(500).json({ error: 'An error occurred making paste!' })
  }
}

const changePastePublicity = async (req, res) => {
  try {
    const query = {owner: req.session.account._id, _id: req.body.id}
    const doc = await Paste.findOne(query)
    doc.public = req.body.value
    await doc.save()

    return res.status(201).json({})
  } catch (err) {
    console.log(err)
    return res.status(500).json({ error: 'An error occurred updating paste publicity!' })
  }
}

const deletePaste = async (req, res) => {
  try {
    const doc = await Paste.deleteOne({owner: req.session.account._id, _id: req.body.id}).exec()
    if (doc.deletedCount != 1) {
      throw new Error('No document was deleted')
    }
    return res.status(201).json({})
  } catch (err) {
    console.log(err)
    return res.status(500).json({ error: 'An error occurred deleting paste!' })
  }
}

module.exports = {
  pasterPage,
  makePaste,
  getPastes,
  singlePaste,
  changePastePublicity,
  deletePaste
} 