const helper = require('./helper.js')
const React = require('react')
const { useState, useEffect } = React
const { createRoot } = require('react-dom/client')

const handlePaste = (e, onPasteAdded) => {
  e.preventDefault();
  helper.hideError();

  const body = e.target.querySelector('#pasteBody').value

  if (!body) {
    helper.handleError('All fields are required')
    return false
  }

  helper.sendPost(e.target.action, {body}, onPasteAdded)
  return false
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
      <input class="makePasteSubmit" type="submit" value="Make Paste" />
    </form>
  )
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
    return (
      <div key={paste._id} className="paste">
        <h3 className="pasteName">ID: {paste._id}</h3>
        <h3 className="pasteBody">Body: {paste.body}</h3>
      </div>
    )
  })

  return (
    <div className="pasteList">
      {pasteNodes}
    </div>
  )
}

const App = () => {
  const [reloadPastes, setReloadPastes] = useState(false)

  return (
    <div>
      <div id="makePaste">
        <PasteForm triggerReload={() => setReloadPastes(!reloadPastes)} />
      </div>
      <div id="pastes">
        <PasteList pastes={[]} reloadPastes={reloadPastes} />
      </div>
    </div>
  )
}

const init = () => {
  const root = createRoot(document.getElementById('app'))
  root.render(<App/>)
}

window.onload = init