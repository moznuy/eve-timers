package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"os"

	"github.com/wailsapp/wails/v2/pkg/runtime"
	"golang.design/x/hotkey"
)

type Config struct {
	AgroTimerDelta  int `json:"agroTimerDelta"`
	SiteTimerDelta  int `json:"siteTimerDelta"`
	AutoRemoveDelay int `json:"autoRemoveDelay"`
}

func DefaultConfig() *Config {
	c := &Config{}
	c.AgroTimerDelta = 60
	c.SiteTimerDelta = 430
	c.AutoRemoveDelay = 30000
	return c
}

func DebugConfig() *Config {
	c := &Config{}
	c.AgroTimerDelta = 3
	c.SiteTimerDelta = 5
	c.AutoRemoveDelay = 2000
	return c
}

func loadConfig(filename string) (*Config, error) {
	// Open the JSON file
	file, err := os.Open(filename)
	if err != nil {
		file, err = os.Create(filename)
		if err != nil {
			return nil, fmt.Errorf("failed to open config file: %w", err)
		}
		defer file.Close()
		config := DefaultConfig()
		encoder := json.NewEncoder(file)
		encoder.SetIndent("", "  ")
		if err := encoder.Encode(config); err != nil {
			return nil, fmt.Errorf("failed to decode config JSON: %w", err)
		}
		return config, nil
	}
	defer file.Close()

	config := DefaultConfig()
	decoder := json.NewDecoder(file)
	if err := decoder.Decode(config); err != nil {
		return nil, fmt.Errorf("failed to decode config JSON: %w", err)
	}

	return config, nil
}

// App struct
type App struct {
	ctx    context.Context
	config Config
}

// NewApp creates a new App application struct
func NewApp() (*App, error) {
	// config, err := loadConfig("config.json")
	// if err != nil {
	// 	return nil, fmt.Errorf("Error loading config: %w\n", err)
	// }
	config := DefaultConfig()
	app := &App{}
	app.config = *config
	return app, nil
}

// startup is called when the app starts. The context is saved
// so we can call the runtime methods
func (a *App) startup(ctx context.Context) {
	a.ctx = ctx

	agroKey := hotkey.New([]hotkey.Modifier{hotkey.ModCtrl}, hotkey.KeyReturn)
	err := agroKey.Register()
	if err != nil {
		log.Fatalf("hotkey: failed to register hotkey: %v", err)
		return
	}
	log.Printf("agroKey: %v is registered\n", agroKey)

	siteKey := hotkey.New([]hotkey.Modifier{hotkey.ModCtrl}, 0x6b) // PLus
	err = siteKey.Register()
	if err != nil {
		log.Fatalf("hotkey: failed to register hotkey: %v", err)
		return
	}
	log.Printf("siteKey: %v is registered\n", siteKey)

	run := func(ctx context.Context, key *hotkey.Hotkey, event string) {
	outer:
		for {
			select {
			case <-key.Keydown():
				log.Printf("hotkey: %v is down\n", key)
				runtime.EventsEmit(ctx, event)
			case <-ctx.Done():
				break outer
			}
		}
		// <-hk.Keyup()
		// log.Printf("hotkey: %v is up\n", hk)
		key.Unregister()
		log.Printf("hotkey: %v is unregistered\n", key)
	}
	go run(ctx, agroKey, "agroKey")
	go run(ctx, siteKey, "siteKey")
}

// Greet returns a greeting for the given name
func (a *App) Greet(name string) string {
	return fmt.Sprintf("Hello %s, It's show time!", name)
}

// // GetBuildType returns the current build type (dev, production, or debug)
// func (a *App) GetBuildType() string {
// 	buildInfo := runtime.Environment(a.ctx)
// 	return buildInfo.BuildType
// }

func (a *App) GetConfig() Config {
	buildInfo := runtime.Environment(a.ctx)
	if buildInfo.BuildType == "dev" {
		return *DebugConfig()
	}
	return a.config
}
