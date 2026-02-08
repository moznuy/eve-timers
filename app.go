package main

import (
	"context"
	"fmt"
	"log"

	"github.com/wailsapp/wails/v2/pkg/runtime"
	"golang.design/x/hotkey"
)

// App struct
type App struct {
	ctx context.Context
}

// NewApp creates a new App application struct
func NewApp() *App {
	return &App{}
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

// GetBuildType returns the current build type (dev, production, or debug)
func (a *App) GetBuildType() string {
	buildInfo := runtime.Environment(a.ctx)
	return buildInfo.BuildType
}
