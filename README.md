# tizentube-exit

A TizenBrew module: [TizenTube](https://github.com/reisxd/TizenTube) (ad-free YouTube on Samsung TVs) plus a way out.

- **YouTube's own Exit works.** Inside TizenBrew, Back on YouTube's home screen, then Exit, normally does nothing. With this module it returns to TizenBrew's module list in the same session, so nothing is killed and TizenBrew's services keep running. Back on the module list then exits TizenBrew.
- **TizenTube itself is unchanged.** The module loads TizenTube's own script and service (`npm/@foxreis/tizentube`, latest release) from jsDelivr at launch.
- Holding Back force-quits TizenBrew instead. That restarts every module service and, in TizenBrew, can drop modules from the list ([reisxd/TizenBrew#111](https://github.com/reisxd/TizenBrew/issues/111)).

Install: TizenBrew, then Module Manager, then **Add GitHub module**, then `sandbreak80/tizentube-exit`. Remove the plain TizenTube module afterwards so only one YouTube tile is left.

ES5 only: it has to run on Tizen 3.0 (Chromium 47).
