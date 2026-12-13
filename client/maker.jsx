const helper = require('./helper.js')
const React = require('react')
const { useState, useEffect } = React
const { createRoot } = require('react-dom/client')
const _ = require('underscore')

const handlePaste = (e, onPasteAdded) => {
  e.preventDefault();
  helper.hideError();

  const body = e.target.querySelector('#pasteBody').value
  e.target.querySelector('#pasteBody').value = ''
  const isPublic = e.target.querySelector('#pastePublic').checked
  e.target.querySelector('#pastePublic').checked = false


  if (!body) {
    helper.handleError('All fields are required')
    return false
  }

  helper.sendPost(e.target.action, {body, public: isPublic}, onPasteAdded)
  return false
}

const handleMakePastePublic = (e, pasteID, onPasteAdded) => {
  e.preventDefault();
  helper.hideError();

  const value = e.target.checked;

  helper.sendPost('/changePastePublicity', {
    id: pasteID,
    value: value
  }, onPasteAdded)
  return false
}

const handleDeletePaste = (e, pasteID, onPasteAdded) => {
  e.preventDefault();
  helper.hideError();

  helper.sendPost('/delete', {
    id: pasteID,
  }, onPasteAdded)
  return false
}

const handleChangePassword = (e) => {
  e.preventDefault();
  helper.hideError();

  const pass = e.target.querySelector("#pass").value
  const pass2 = e.target.querySelector("#pass2").value

  if (!pass || !pass2) {
    helper.handleError('All fields are required')
    return false
  }

  if (pass !== pass2) {
    helper.handleError('Passwords do not match')
    return false
  }

  helper.sendPost(e.target.action, {pass, pass2})
  return false
}

const handleChangeLimit = e => {
  e.preventDefault();
  helper.hideError();


}


const PasteForm = (props) => {
  return (
    <form
      id="pasteForm"
      onSubmit={e => handlePaste(e, props.triggerReload)}
      name="pasteForm"
      action="/maker"
      method="POST"
      className="pasteForm"
    >
      <label htmlFor="body">Paste Body: </label>
      <textarea id="pasteBody" name="body" placeholder="Paste Body"/>
      <label htmlFor="public">Public: </label>
      <input type="checkbox" name="public" id="pastePublic" />
      <input class="makePasteSubmit" type="submit" value="Make Paste" />
    </form>
  )
}

const PasteDisplay = (props) => {
  return (
    <div key={props.paste._id} className="paste">
      <h3 className="pasteName">
        {props.paste.public ? <a href={`/paste/${props.paste._id}`}>ID: {props.paste._id}</a> : `ID: ${props.paste._id}`}
      </h3>
      <h3 className="pasteCreated">
        Created: {new Date(props.paste.createdDate).toLocaleString()}
      </h3>
      <h3 className="pasteEdited">
        Updated: {new Date(props.paste.updatedDate).toLocaleString()}
      </h3>
      <h3 className="pastePublic">Public: 
        <input type="checkbox" name="public" checked={props.paste.public || false} onChange={e => handleMakePastePublic(e, props.paste._id, props.triggerReload)}/>
      </h3>
      <h3 className="pasteDelete">
        <input type="button" value="Delete" onClick={e => handleDeletePaste(e, props.paste._id, props.triggerReload)}/>
      </h3>
      <h3 className="pasteBody">Body: 
        <pre><code>{_.unescape(props.paste.body)}</code></pre>
      </h3>
    </div>
  );
}

const PasteList = (props) => {
  const [pastes, setPastes] = useState(props.pastes)

  useEffect(() => {
    const loadPastesFromServer = async () => {
      const response = await fetch('/getPastes')
      const data = await response.json();
      setPastes(data.pastes)
    }
    loadPastesFromServer()
  }, [props.reloadPastes])

  if (pastes.length === 0) {
    return (
      <div className="pasteList">
        <h3 className='emptyPaste'>No Pastes Yet!</h3>
      </div>
    )
  }

  const pasteNodes = pastes.map(paste => {
    return <PasteDisplay paste={paste} triggerReload={props.triggerReload}/>
  })

  return (
    <div className="pasteList">
      {pasteNodes}
    </div>
  )
}

const ResetPasswordWindow = (props) => {
  return (
    <form 
      id="loginForm" 
      name="loginForm" 
      onSubmit={handleChangePassword}
      action="/changePassword" 
      method="POST" 
      className="mainForm">
      <label htmlFor="pass">Password: </label>
      <input id="pass" type="password" name="pass" placeholder="password"/>
      <label htmlFor="pass2">Repeat Password: </label>
      <input id="pass2" type="password" name="pass2" placeholder="password"/>
      <input className="formSubmit" type="submit" value="Change Password" />
      <input className="formSubmit" type="button" value="Cancel" onClick={() => window.location.reload()}></input>
    </form>
  )
}

const AccountStatus = (props) => {
  return (
    <>
      <form
        id="limitForm"
        name="limitForm"
        onSubmit={handleChangeLimit}
        action="/changeLimit"
        method="POST"
      >
        <label htmlFor="limit">Limit: </label>
        <select name="limit" id="limit">
          <option value="1">1 Paste</option>
          <option value="10">10 Pastes</option>
          <option value="100">100 Pastes</option>
        </select>
        <input type="submit" value="Submit" />
      </form>
    </>
  )
}

const App = () => {
  const [reloadPastes, setReloadPastes] = useState(false)

  return (
    <div>
      <div id="accountInfo">
        <AccountStatus> </AccountStatus>
      </div>
      <div id="makePaste">
        <PasteForm triggerReload={() => setReloadPastes(!reloadPastes)} />
      </div>
      <div id="pastes">
        <PasteList pastes={[]} reloadPastes={reloadPastes} triggerReload={() => setReloadPastes(!reloadPastes)}/>
      </div>
    </div>
  )
}

const init = () => {
  const changePasswordButton = document.getElementById('changePasswordButton')

  const root = createRoot(document.getElementById('app'))

  changePasswordButton.addEventListener('click', e => {
    e.preventDefault()
    root.render( <ResetPasswordWindow /> )
    return false
  })

  root.render(<App/>)

  console.log(window)
}

window.onload = init