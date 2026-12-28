(function initOptions() {
  "use strict";

  const themeApi = window.JsonFormatterTheme;
  const themeInputs = Array.from(
    document.querySelectorAll<HTMLInputElement>('input[name="theme"]')
  );
  const status = document.getElementById("settings-status") as HTMLSpanElement;
  let statusTimer: number | undefined;
  let savedPreference: ThemePreference = "system";
  let saveSequence = 0;

  function selectPreference(preference: ThemePreference): void {
    themeInputs.forEach((input) => {
      input.checked = input.value === preference;
    });
  }

  function showStatus(message: string): void {
    window.clearTimeout(statusTimer);
    status.textContent = message;
    statusTimer = window.setTimeout(() => {
      status.textContent = "";
    }, 1800);
  }

  const connection = themeApi.connect(document.documentElement, {
    onPreferenceChange(preference) {
      savedPreference = preference;
      selectPreference(preference);
    }
  });

  connection.ready.then((preference) => {
    if (saveSequence === 0) {
      savedPreference = preference;
      selectPreference(preference);
    }
  });

  themeInputs.forEach((input) => {
    input.addEventListener("change", async () => {
      if (!input.checked) {
        return;
      }
      const sequence = ++saveSequence;
      const previousPreference = savedPreference;
      const preference = input.value as ThemePreference;
      connection.apply(preference);
      try {
        const persisted = await themeApi.setPreference(preference);
        if (sequence === saveSequence) {
          savedPreference = persisted;
          showStatus("Theme saved");
        }
      } catch (_error) {
        if (sequence === saveSequence) {
          connection.apply(previousPreference);
          selectPreference(previousPreference);
          showStatus("Could not save theme");
        }
      }
    });
  });
})();
