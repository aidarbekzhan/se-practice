# Diagrams

## component-structure

```mermaid
classDiagram
    class PersonalWebsiteApp {
        +String currentLang
        +String currentTheme
        +init() void
        +bindNavigation() void
        +bindCopyEmail() void
    }

    class LanguageController {
        +String[] supportedLangs
        +Map~String, Object~ cache
        +Number activeRequestId
        +resolveInitialLang() String
        +loadLocale(code) Promise~Object~
        +applyTranslations(dict, code) void
    }

    class LocaleBundle {
        +String code
        +Object meta
        +Object a11y
        +Object theme
        +Object hero
        +Object about
        +Object learning
        +Object hobbies
        +Object contact
        +Object privacy
        +Object validation
    }

    class ContactFormHandler {
        +validateName(value) Boolean
        +validateEmail(value) Boolean
        +validateMessage(value) Boolean
        +handleSubmit(event) void
        +renderStatus(key, isError) void
    }

    class ThemeAndAccessibility {
        +resolveInitialTheme() String
        +applyTheme(theme) void
        +setupScrollEffects() void
        +handleBrokenAsset(img) void
    }

    PersonalWebsiteApp --> LanguageController : delegates i18n
    PersonalWebsiteApp --> ContactFormHandler : binds form
    PersonalWebsiteApp --> ThemeAndAccessibility : manages theme and UI
    LanguageController --> LocaleBundle : loads kk / ru / en
    ContactFormHandler --> LanguageController : reads localized messages
    ThemeAndAccessibility --> LanguageController : updates theme labels

```

## sequence-language-switch

```mermaid
sequenceDiagram
    actor Visitor
    participant UI as "HTML View (index.html)"
    participant I18n as "LanguageController (app.js)"
    participant Locale as "Locale JSON (lang/{kk,ru,en}.json)"
    participant Form as "ContactFormValidator (app.js)"

    Visitor->>UI: Opens site over HTTPS
    UI->>I18n: initLanguage() (URL ?lang= / localStorage / default "en")
    I18n->>Locale: fetch("./lang/" + code + ".json")
    alt Locale JSON loaded
        Locale-->>I18n: Translation dictionary
        I18n->>UI: Set <html lang>, title, meta, [data-i18n] nodes
    else Network or file:// error
        Locale-->>I18n: Fetch error
        I18n->>UI: Apply built-in fallback dictionary & show notice
    end

    Visitor->>UI: Clicks language button (KK / RU / EN)
    UI->>I18n: switchLanguage(code) while preserving #hash section
    I18n->>Locale: Load target dictionary
    I18n->>UI: Re-render text, aria-labels, and active button state

    Visitor->>UI: Submits contact form (name, email, message)
    UI->>Form: validateContactForm()
    alt Invalid fields
        Form-->>UI: Show localized validation errors (no reload)
    else Valid fields
        Form-->>UI: Show localized confirmation & mailto action
    end

```
