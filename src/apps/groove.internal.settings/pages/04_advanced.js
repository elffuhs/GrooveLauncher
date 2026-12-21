document.querySelector("#dumpbtn").addEventListener("flowClick", async () => {
    try {

        if (await Groove.copyToClipboard(JSON.stringify(window.parent.allappsarchive))) {
            parent.GrooveBoard.alert(
                window.i18n.t("settings.alerts.copy_success.title"),
                window.i18n.t("settings.alerts.copy_success.message"),
                [{ title: window.i18n.t("common.actions.ok"), style: "default", inline: true, action: () => { } }]
            );
        } else {
            parent.GrooveBoard.alert(
                window.i18n.t("settings.alerts.copy_failed.title"),
                window.i18n.t("settings.alerts.copy_failed.message"),
                [{ title: window.i18n.t("common.actions.ok"), style: "default", inline: true, action: () => { } }]
            );
        }

    } catch (error) {
        parent.GrooveBoard.alert(
            window.i18n.t("settings.alerts.copy_failed.title"),
            window.i18n.t("settings.alerts.copy_failed.message"),
            [{ title: window.i18n.t("common.actions.ok"), style: "default", inline: true, action: () => { } }]
        );
    }
})

document.querySelector("div.double-tap-sleep-toggle-switch > div > .metro-toggle-switch").addEventListener("checked", (e) => {
    e.target.parentNode.parentNode.querySelector("p").innerText = e.target.hasAttribute("checked") ? i18n.t("common.actions.on") : i18n.t("common.actions.off")
    localStorage.setItem("doubleTapSleep", e.target.hasAttribute("checked"))
})
document.querySelector("div.alternative-wallpaper-toggle-switch > div > .metro-toggle-switch").addEventListener("checked", (e) => {
    e.target.parentNode.parentNode.querySelector("p").innerText = e.target.hasAttribute("checked") ? i18n.t("common.actions.on") : i18n.t("common.actions.off")
    localStorage.setItem("alternativeWallpaper", e.target.hasAttribute("checked"))
    window.parent.GrooveBoard.backendMethods.wallpaper.alternative()
})
document.querySelector("div.force-rtl-toggle-switch > div > .metro-toggle-switch").addEventListener("checked", (e) => {
    e.target.parentNode.parentNode.querySelector("p").innerText = e.target.hasAttribute("checked") ? i18n.t("common.actions.on") : i18n.t("common.actions.off")
    localStorage.setItem("forceRTL", e.target.hasAttribute("checked"))
    if (localStorage.getItem("textDirection") == "rtl" || localStorage.getItem("forceRTL") == "true"){
        window.parent.GrooveBoard.backendMethods.setTextDirection("rtl");
        window.parent.GrooveBoard.backendMethods.setTextDirection("rtl");
    }  else {
        window.parent.GrooveBoard.backendMethods.setTextDirection("ltr");
        window.parent.GrooveBoard.backendMethods.setTextDirection("ltr");
    }

})

if (localStorage["doubleTapSleep"] == "true") {
    document.querySelector("div.double-tap-sleep-toggle-switch > p").innerText = i18n.t("common.actions.on")
    document.querySelector("div.double-tap-sleep-toggle-switch > div > .metro-toggle-switch").setAttribute("checked", "")
}
if (localStorage["alternativeWallpaper"] == "true") {
    document.querySelector("div.alternative-wallpaper-toggle-switch > p").innerText = i18n.t("common.actions.on")
    document.querySelector("div.alternative-wallpaper-toggle-switch > div > .metro-toggle-switch").setAttribute("checked", "")
}
if (localStorage["forceRTL"] == "true") {
    document.querySelector("div.force-rtl-toggle-switch > p").innerText = i18n.t("common.actions.on")
    document.querySelector("div.force-rtl-toggle-switch > div > .metro-toggle-switch").setAttribute("checked", "")
}