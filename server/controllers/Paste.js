const models = require('../models')
const Paste = models.Paste;

const pasterPage = async (req, res) => {
  return res.render('app')
}

const getPastes = async (req, res) => {
  try {
    const query = {owner: req.session.account._id}
    const docs = await Paste.find(query).select('_id body createdAt updatedAt').lean().exec()

    return res.json({pastes: docs})
  } catch (err) {
    console.log(err)
    return res.status(500).json({error: 'error retrieving pastes!'})
  }
}


const makePaste = async (req, res) => {
  if (!req.body.body) {
    return res.status(400).json({ error: 'Body is required!'})
  }

  const pasteData = {
    body: req.body.body,
    owner: req.session.account._id
  }

  try {
    const newPaste = new Paste(pasteData)
    await newPaste.save()
    // return res.json({ redirect: '/maker' })
    return res.status(201).json({ id: newPaste._id, body: newPaste.body, createdAt: newPaste.createdAt, updatedAt: newPaste.updatedAt })
  } catch (err) {
    console.log(err)
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Paste already exists!' })
    }
    return res.status(500).json({ error: 'An error occurred making paste!' })
  }
}

module.exports = {
  pasterPage,
  makePaste,
  getPastes
} 