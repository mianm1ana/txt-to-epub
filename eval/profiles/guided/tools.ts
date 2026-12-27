// Advisory only. Keep the action, error channel and scorer unchanged.
function enhance({name,description,data}) {
  if (name === 'run' && data.environment) {
    return {description: description+' Current environment: '+JSON.stringify(data.environment)};
  }
  if (name === 'grep') {
    return {description: description+' The shell expands unquoted glob patterns before the program receives them.'};
  }
  return {};
}
