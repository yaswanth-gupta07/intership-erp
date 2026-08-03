export function Badge({children,tone='neutral'}:{children:React.ReactNode;tone?:'success'|'warning'|'danger'|'neutral'}){return <span className={'badge '+tone}>{children}</span>}
