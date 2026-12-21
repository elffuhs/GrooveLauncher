window.Groove = window.Groove || window.parent.Groove

document.querySelector("#resetbtn").addEventListener("flowClick", () => {
    window.parent.GrooveBoard.alert(
        window.i18n.t("settings.alerts.reset.title"),
        window.i18n.t("settings.alerts.reset.message"),
        [{
            title: window.i18n.t("common.actions.yes"), style: "default", inline: true, action: async () => {
                await window.parent.GrooveBoard.backendMethods.reset()
                appViewEvents.reloadApp()
            }
        }, { title: window.i18n.t("common.actions.no"), style: "default", inline: true, action: () => { } }]
    );
})

document.querySelector("#fdroidbutton").addEventListener("flowClick", () => {
    Groove.openURL("https://f-droid.org/packages/org.groovelauncher2/")
})

document.querySelectorAll("div.credit-item > p:nth-child(2)").forEach(e => e.addEventListener("flowClick", function (event) {
    Groove.openURL(e.getAttribute("url"))
}))

document.querySelector("#about-app-version").setAttribute("data-i18n-params", `{version: "${Groove.getAppVersion()}"}`)
document.querySelector("#about-webview-version").setAttribute("data-i18n-params", `{version: "${Groove.getWebViewVersion()}"}`)

function incompatibleWebViewVersion(compatible = false) {
    if (compatible) {
        document.querySelector("#about-webview-version").innerHTML += " <span style='color:var(--metro-color-green);'>(compatible)</span>"
    } else {
        document.querySelector("#about-webview-version").innerHTML += " <span style='color:var(--metro-color-red);'>(incompatible)</span>"
    }
}

try {
    var majorVersion = Number(Groove.getWebViewVersion().split(".")[0])
    if (majorVersion < 125 || String(majorVersion) == "NaN") {
        incompatibleWebViewVersion()
    } else {
        incompatibleWebViewVersion(true)
    }
} catch (error) {
    incompatibleWebViewVersion()
}

document.querySelector("#buymeacoffee").addEventListener("flowClick", () => {
    Groove.openURL("https://www.buymeacoffee.com/berkaytumal")
})
