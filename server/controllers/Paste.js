const models = require('../models')
const Paste = models.Paste;

const makerPage = async (req, res) => {
  return res.render('app')
}

const getPastes = async (req, res) => {
  try {
    const query = {owner: req.session.account._id}
    const docs = await Paste.find(query).select('_id body createdAt').lean().exec()

    return res.json({pastes: docs})
  } catch (err) {
    console.log(err)
    return res.status(500).json({error: 'error retrieving pastes!'})
  }
}


const makeDomo = async (req, res) => {
  if (!req.body.name || !req.body.age) {
    return res.status(400).json({ error: 'Both name and age are required!'})
  }

  const domoData = {
    name: req.body.name,
    age: req.body.age,
    owner: req.session.account._id
  }

  try {
    const newDomo = new Domo(domoData)
    await newDomo.save()
    // return res.json({ redirect: '/maker' })
    return res.status(201).json({name: newDomo.name, age: newDomo.age})
  } catch (err) {
    console.log(err)
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Domo already exists!' })
    }
    return res.status(500).json({ error: 'An error occurred making domo!' })
  }
}

module.exports = {
  makerPage,
  makeDomo,
  getPastes
} 