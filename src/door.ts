// Pages requests the keepsake only at the door. The offline version embeds it.
// A four-digit surprise is not strong access control for a public site.
type Contents = { portrait: string; track?: string }
type Envelope = { salt: string; iv: string; bytes: string; photoSize: number; mime: string }

function decode(text: string) {
  const raw = atob(text)
  const bytes = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
  return bytes
}
async function unseal(pin: string, data: Envelope): Promise<Contents | null> {
  if (!crypto.subtle) throw new Error('需要支持安全解锁的浏览器，请用手机预览链接打开。')
  const source = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, [
    'deriveKey',
  ])
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: decode(data.salt), iterations: 600000 },
    source,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  )
  const plain = await crypto.subtle
    .decrypt({ name: 'AES-GCM', iv: decode(data.iv) }, key, decode(data.bytes))
    .catch(() => null)
  if (!plain) return null
  const url = (bytes: ArrayBuffer, type: string) => URL.createObjectURL(new Blob([bytes], { type }))
  return {
    portrait: url(plain.slice(0, data.photoSize), 'image/jpeg'),
    track: data.mime ? url(plain.slice(data.photoSize), data.mime) : undefined,
  }
}

export function cabinDoor(setPortrait: (url: string) => Promise<void>) {
  const config = document.getElementById('door-config')
  if (!config) return
  const dialog = document.createElement('dialog')
  dialog.id = 'cabin-door'
  dialog.setAttribute('aria-labelledby', 'door-title')
  dialog.innerHTML = `<form>
    <button type="button" aria-label="留在雪地" class="leave">×</button>
    <div class="filigree" aria-hidden="true">✧　❄　✧</div>
    <strong>For JoJo</strong>
    <h2 id="door-title">小屋的灯，为你而亮</h2>
    <label for="door-code">输入四位密码，推开木门</label>
    <input id="door-code" type="password" inputmode="numeric" maxlength="4"
      enterkeyhint="go" autocomplete="off" spellcheck="false" autofocus
      aria-describedby="door-status" />
    <div id="door-status" role="status"></div>
    <button class="unlock" type="submit">打开木门</button>
  </form>`
  document.body.append(dialog)
  const input = dialog.querySelector('input')!
  const message = dialog.querySelector<HTMLElement>('#door-status')!
  const button = dialog.querySelector<HTMLButtonElement>('.unlock')!
  const offline = config.dataset.mode === 'offline'
  let sealed: Envelope | undefined
  async function payload(): Promise<Envelope> {
    if (sealed) return sealed
    if (offline) return JSON.parse(config!.textContent!)
    const response = await fetch(config!.dataset.src!, { signal: AbortSignal.timeout(25000) })
    if (!response.ok) throw Error('相框还没准备好，请稍后重试。')
    return (sealed = await response.json())
  }
  let enter: (() => void) | undefined
  let unlocked = false,
    request = 0,
    trackUrl = ''
  function reset() {
    request++
    input.value = ''
    input.readOnly = false
    button.disabled = false
    message.textContent = ''
    input.removeAttribute('aria-invalid')
    enter = undefined
  }
  dialog.querySelector<HTMLButtonElement>('.leave')!.onclick = () => dialog.close()
  dialog.onclose = reset
  input.oninput = () => {
    input.value = input.value.replace(/[^0-9]/g, '')
    input.removeAttribute('aria-invalid')
    message.textContent = ''
  }
  dialog.querySelector('form')!.onsubmit = async (e) => {
    e.preventDefault()
    if (button.disabled) return
    if (input.value.length !== 4) {
      message.textContent = '请输入四位数字。'
      input.focus()
      return
    }
    const id = ++request
    const pin = input.value
    input.readOnly = button.disabled = true
    message.textContent = '正在开门…'
    let assets: Contents | null = null
    try {
      assets = await unseal(pin, await payload())
      if (!dialog.open || id !== request) return
      if (!assets) throw new Error('密码不对，再试一次吧。')
      await setPortrait(assets.portrait)
      if (!dialog.open || id !== request) return
      const audio = document.querySelector<HTMLAudioElement>('#cabin-track')
      if (audio && assets.track) {
        audio.src = assets.track
        trackUrl = assets.track
      }
      sealed = undefined
      unlocked = true
      dialog.close()
      enter?.()
    } catch (error) {
      if (id !== request || !dialog.open) return
      input.value = ''
      input.readOnly = button.disabled = false
      input.setAttribute('aria-invalid', 'true')
      message.textContent =
        error instanceof Error && !(error instanceof TypeError)
          ? error.message
          : '小屋暂时没有回应，请检查网络后重试。'
      input.focus()
    } finally {
      if (assets) {
        URL.revokeObjectURL(assets.portrait)
        if (assets.track && assets.track !== trackUrl) URL.revokeObjectURL(assets.track)
      }
    }
  }
  return {
    dialog,
    get locked() {
      return !unlocked
    },
    ask(continueInside: () => void) {
      reset()
      enter = continueInside
      dialog.showModal()
      input.focus()
    },
    dispose() {
      reset()
      dialog.remove()
      if (offline && trackUrl) URL.revokeObjectURL(trackUrl)
    },
  }
}
