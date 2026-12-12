/* ==========================================================================
   Modal
   A small wrapper around the native <dialog> element. The browser handles the
   focus trap and Escape key, while we add backdrop clicks and scroll locking.
   ========================================================================== */

import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

export default function Modal({
  open,
  onClose,
  labelledBy,
  describedBy,
  className = '',
  children,
}) {
  const dialogRef = useRef(null)

  /* Open and close the native dialog with the `open` prop. After opening we
     focus the element marked with data-autofocus, if there is one. */
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) {
      return
    }

    if (open && !dialog.open) {
      dialog.showModal()
      dialog.querySelector('[data-autofocus]')?.focus()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  /* Keep the page behind the modal from scrolling. */
  useEffect(() => {
    if (!open) {
      return undefined
    }

    const root = document.documentElement
    const previousBodyOverflow = document.body.style.overflow
    const previousRootOverflow = root.style.overflow

    document.body.style.overflow = 'hidden'
    root.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousBodyOverflow
      root.style.overflow = previousRootOverflow
    }
  }, [open])

  function handleCancel(event) {
    /* Escape closes the modal through our React state so the parent stays in
       sync. */
    event.preventDefault()
    onClose()
  }

  function handleClick(event) {
    /* A click on the backdrop targets the dialog itself, not the panel. */
    if (event.target === dialogRef.current) {
      onClose()
    }
  }

  return createPortal(
    <dialog
      ref={dialogRef}
      className={`dialog${className ? ` ${className}` : ''}`}
      aria-modal="true"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onCancel={handleCancel}
      onClick={handleClick}
    >
      {open && <div className="dialog__panel">{children}</div>}
    </dialog>,
    document.body,
  )
}
