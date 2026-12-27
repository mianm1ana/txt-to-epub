// Describe runtime facts and ordering constraints, never the outcome of an operation.
function enhance({name,description,data}) {
  let note = '';
  if (name === 'run' && data.environment) note = 'Current capabilities: '+JSON.stringify(data.environment);
  if (name === 'grep') note = 'Shell globbing applies to unquoted arguments before search.';
  if (name === 'render') note = 'Asynchronous producer. The output file becomes available only when this call returns.';
  if (name === 'read') note = 'Use an existing listed file, a provided skill path or a completed output. Calls within one turn may run concurrently.';
  return {description: note ? description+' '+note : description};
}
