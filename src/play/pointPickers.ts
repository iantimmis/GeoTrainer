/** Boards drawn on a canvas register here to say which place is under a screen point. */
export const pointPickers = new WeakMap<Element, (clientX: number, clientY: number) => string | undefined>()
