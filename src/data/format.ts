const dateFmt = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' })

export const formatDate = (iso: string) => dateFmt.format(new Date(iso))
