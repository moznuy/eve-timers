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

	hk := hotkey.New([]hotkey.Modifier{hotkey.ModCtrl}, hotkey.KeyReturn)
	err := hk.Register()
	if err != nil {
		log.Fatalf("hotkey: failed to register hotkey: %v", err)
		return
	}
	log.Printf("hotkey: %v is registered\n", hk)

	go func() {
		for {
			<-hk.Keydown()
			log.Printf("hotkey: %v is down\n", hk)
			runtime.EventsEmit(a.ctx, "keydown")
		}
		// <-hk.Keyup()
		// log.Printf("hotkey: %v is up\n", hk)
		hk.Unregister()
		log.Printf("hotkey: %v is unregistered\n", hk)
	}()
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
