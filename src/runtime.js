// Development shortcuts are never active in the distributed beta, even on localhost.
// This is a UI guard, not a security boundary: static client code remains inspectable.
(function(root){
  const query = new URLSearchParams(location.search);
  const dev = document.querySelector('meta[name="nox-build"]')?.content === "development"
    && ["localhost","127.0.0.1","[::1]"].includes(location.hostname);
  root.NoxRuntime=Object.freeze({dev,flag:key=>dev&&query.has(key),value:key=>dev?query.get(key):null});
})(globalThis);
