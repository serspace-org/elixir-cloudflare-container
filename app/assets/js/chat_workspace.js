// Observe the stream's DOM so following new messages doesn't depend on
// unrelated LiveView assigns (presence, diagnostics, etc.) changing.
export const ChatTimeline = {
  mounted() {
    this.log = this.el.querySelector("#chat-messages")
    this.jump = this.el.querySelector("#chat-latest button")
    this.following = true
    this.toLatest = () => {
      this.following = true
      this.log.scrollTop = this.log.scrollHeight
      if (document.activeElement === this.jump) this.log.focus({preventScroll: true})
      this.jump.hidden = true
    }
    this.onScroll = () => {
      this.following = this.log.scrollHeight - this.log.scrollTop - this.log.clientHeight < 48
      if (this.following) this.jump.hidden = true
    }
    this.log.addEventListener("scroll", this.onScroll, {passive: true})
    this.jump.addEventListener("click", this.toLatest)
    this.observer = new MutationObserver(() => {
      if (this.following) this.toLatest()
      else this.jump.hidden = false
    })
    this.observer.observe(this.log, {childList: true})
    this.toLatest()
  },

  destroyed() {
    this.observer.disconnect()
    this.log.removeEventListener("scroll", this.onScroll)
    this.jump.removeEventListener("click", this.toLatest)
  }
}

export const ChatComposer = {
  mounted() {
    this.input = this.el.querySelector("#chat-input")
    this.send = this.el.querySelector("button[type=submit]")
    this.onKey = event => {
      if (event.key !== "Enter" || event.shiftKey || event.isComposing || event.keyCode === 229) return
      event.preventDefault()
      if (!this.send.disabled) this.el.requestSubmit(this.send)
    }
    this.onSubmit = () => { this.submitted = this.input.value }
    this.input.addEventListener("keydown", this.onKey)
    this.el.addEventListener("submit", this.onSubmit)
    this.handleEvent("chat:sent", () => {
      // A failed send or text typed while a send was pending must survive.
      if (this.input.value === this.submitted) this.input.value = ""
      if (document.activeElement === this.send) this.input.focus()
    })
  },

  destroyed() {
    this.input.removeEventListener("keydown", this.onKey)
    this.el.removeEventListener("submit", this.onSubmit)
  }
}

export const ChatCopyLink = {
  mounted() {
    const input = this.el.closest("details").querySelector("#share-url")
    const status = this.el.closest("details").querySelector("#chat-copy-status")
    this.copy = async () => {
      try {
        await navigator.clipboard.writeText(input.value)
        status.textContent = "Link copied."
      } catch (_error) {
        if (!input.isConnected) return
        input.focus()
        input.select()
        status.textContent = "Copy the selected link."
      }
    }
    this.el.addEventListener("click", this.copy)
  },

  destroyed() { this.el.removeEventListener("click", this.copy) }
}
