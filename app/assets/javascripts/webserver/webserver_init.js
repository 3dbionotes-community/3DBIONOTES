//= require jquery
var GA_ID = "G-BRPGRQ278S"; // RINCHEN: G-1WTRK5CB7C / 3DBIONOTES: G-BRPGRQ278S
var CONSENT_COOKIE = "analytics_consent"; // "granted" or "denied"
var CONSENT_DAYS = 180;

// Does nothing until the user accepts, so the calls below never fail
window.gtag = function () {};

function loadAnalytics() {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
        window.dataLayer.push(arguments);
    };
    gtag("js", new Date());
    gtag("config", GA_ID, {
        cookie_domain: window.location.hostname, // not shared with other csic.es sites
        cookie_expires: 13 * 30 * 24 * 60 * 60, // 13 months, in seconds
        cookie_update: false, // do not extend it on every visit
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
    });
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(script);
}

function deleteAnalyticsCookies() {
    var names = ["_ga", "_ga_" + GA_ID.replace("G-", "")];
    var domains = ["", ";domain=" + window.location.hostname, ";domain=.csic.es"];
    names.forEach(function (name) {
        domains.forEach(function (domain) {
            document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/" + domain;
        });
    });
}

var $j = jQuery.noConflict();

$j(document).ready(function () {
    $j(".btn-contact").bind("click", () => {
        gtag("event", "clicked_contact", {
            location_hash: window.location.hash,
            location_pathname: window.location.pathname,
            location_href: window.location.href,
        });
    });
    $j(".cta-covid").bind("click", () => {
        gtag("event", "clicked_cta", {
            action: "go_to",
            location_hash: window.location.hash,
            location_pathname: window.location.pathname,
            location_href: window.location.href,
            href: "/covid19",
        });
    });
    $j(".cta-example").bind("click", () => {
        gtag("event", "clicked_cta", {
            action: "view_example",
            location_hash: window.location.hash,
            location_pathname: window.location.pathname,
            location_href: window.location.href,
            href: $j(".cta-example").data("id"),
        });
    });

    const form = document.querySelector(".search_form");
    if (form)
        form.addEventListener("submit", function (event) {
            event.preventDefault();
            gtag("event", "search", {
                on: "home_page",
                query: $j("#input-search").val(),
                location: window.location.hash,
            });
            form.submit();
        });

    $j(".submit_form").submit(function (event) {
        if (!$j("#structure_file").val()) {
            alert("No file selected. Please select a coordinates file.");
            event.preventDefault();
        } else {
            $j(".submit_form").css("display", "none");
            $j(".wait_div").css("display", "block");
        }
    });

    $j(".database_form").submit(function (event) {
        if (!$j("#queryId").val()) {
            alert("MISSING ID");
            event.preventDefault();
        } else {
            $j(".database_form").css("display", "none");
            $j(".wait_div").css("display", "block");
        }
    });

    $j("#network_example").click(function () {
        $j("#queryId").html("P01111\nP01112\nP01116");
        $j("#has_structure_flag_flag").prop("checked", true);
    });
    
    function setCookie(cname, cvalue, exdays) {
        var d = new Date();
        d.setTime(d.getTime() + (exdays * 24 * 60 * 60 * 1000));
        var expires = "expires=" + d.toUTCString();
        document.cookie = cname + "=" + cvalue + ";" + expires + ";path=/";
    }

    function getCookie(cname) {
        var name = cname + "=";
        var decodedCookie = decodeURIComponent(document.cookie);
        var cookieArray = decodedCookie.split(';');
        for (var i = 0; i < cookieArray.length; i++) {
            var cookie = cookieArray[i].trim();
            if (cookie.indexOf(name) === 0) {
                return cookie.substring(name.length, cookie.length);
            }
        }
        return "";
    }

        function toggleConsentBanner(visible) {
        $j("#cookiesConsent").css("display", visible ? "flex" : "none");
    }

    var consent = getCookie(CONSENT_COOKIE);
    if (consent === "granted") loadAnalytics();
    else deleteAnalyticsCookies();
    toggleConsentBanner(consent === "");

    $j("#acceptCookies").click(function () {
        setCookie(CONSENT_COOKIE, "granted", CONSENT_DAYS);
        toggleConsentBanner(false);
        if (consent !== "granted") loadAnalytics();
        consent = "granted";
    });

    $j("#rejectCookies").click(function () {
        var wasGranted = consent === "granted";
        setCookie(CONSENT_COOKIE, "denied", CONSENT_DAYS);
        deleteAnalyticsCookies();
        consent = "denied";
        toggleConsentBanner(false);
        if (wasGranted) window.location.reload(); // stops the script already loaded
    });

    $j("#cookieSettings").click(function () {
        toggleConsentBanner(true);
    });

});
