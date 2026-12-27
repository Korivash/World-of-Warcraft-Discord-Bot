module.exports = (name) => {
  const stamp = () => `${new Date().toISOString()} [${name}]`;
  return {
    info: (...args) => console.log(stamp(), ...args),
    error: (...args) => console.error(stamp(), ...args),
  };
};
