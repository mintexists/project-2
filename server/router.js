const controllers = require('./controllers')
const mid = require('./middleware')

const router = (app) => {
  app.get('/getPastes', mid.requiresLogin, controllers.Paste.getPastes)

  app.get('/login', mid.requiresSecure, mid.requiresLogout, controllers.Account.loginPage)
  app.post('/login', mid.requiresSecure, mid.requiresLogout, controllers.Account.login)

  // app.get('/signup', mid.requiresSecure, mid.requiresLogout, controllers.Account.signupPage)
  app.post('/signup', mid.requiresSecure, mid.requiresLogout, controllers.Account.signup)

  app.post('/changePassword', mid.requiresSecure, mid.requiresLogin, controllers.Account.changePassword)

  app.get('/logout', mid.requiresLogin, controllers.Account.logout)

  app.get('/maker', mid.requiresLogin, controllers.Paste.pasterPage);
  app.post('/maker', mid.requiresLogin, controllers.Paste.makePaste)

  app.get('/', mid.requiresSecure, mid.requiresLogout, controllers.Account.loginPage)

  app.get('/paste/:pasteID', controllers.Paste.singlePaste);

  app.post('/changePastePublicity', mid.requiresSecure, mid.requiresLogin, controllers.Paste.changePastePublicity)
  
  app.post('/delete', mid.requiresSecure, mid.requiresLogin, controllers.Paste.deletePaste)

  app.get('/pasteLimit', mid.requiresLogin, controllers.Account.getPasteLimit);
  app.post('/pasteLimit', mid.requiresLogin, controllers.Account.setPasteLimit)

  app.get('*err404', (req, res) => res.redirect('/'))
}

module.exports = router;