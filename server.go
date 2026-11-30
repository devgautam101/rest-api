package main

import (
	"fmt"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/devgautam101/rest-api/serlog"
	"github.com/devgautam101/rest-api/serlog/color"
	"github.com/devgautam101/rest-api/src"
	"github.com/devgautam101/rest-api/src/config"
	"github.com/devgautam101/rest-api/src/db"
	"github.com/gofiber/fiber/v3"
)

func main() {
	// 1. Initialize configurations
	cfg := config.ConfigEnv()

	// 2. Set up graceful shutdown channel
	sigchan := make(chan os.Signal, 1)
	signal.Notify(sigchan, os.Interrupt, syscall.SIGTERM)

	// 3. Initialize App & Defer DB Closing safely
	app := src.App(cfg)
	defer func() {
		if connection := db.GetConnection(); connection != nil && connection.DB != nil {
			if err := connection.DB.Close(); err != nil {
				serlog.Error("DB close error: " + err.Error())
			} else {
				serlog.Success("Database connection closed cleanly")
			}
		}
	}()

	// 4. Start Fiber Server in a separate goroutine
	go func() {
		addr := fmt.Sprintf("http://%s:%s", cfg.Host, cfg.Port)
		serlog.Success(fmt.Sprintf("Attempting to start server on %s...", addr))

		if err := app.Listen(addr,fiber.ListenConfig{DisableStartupMessage: true}); err != nil {
			// FIX: If the configured Host IP (like 100.76.x.x) is invalid/stale,
			// fallback automatically to global binding (0.0.0.0) so it doesn't crash!
			serlog.Error(fmt.Sprintf("Failed to bind to %s (%v). Falling back to global ': %s'...", addr, err, cfg.Port))

			fallbackAddr := fmt.Sprintf(":%s", cfg.Port)
			if fallbackErr := app.Listen(fallbackAddr); fallbackErr != nil {
				serlog.Error("Critical: unable to start the Server even on fallback: " + fallbackErr.Error())
				// Push signal to shut down app cleanly if fallback completely fails
				sigchan <- syscall.SIGTERM
			}
		}
	}()

	// Block until an interrupt signal is received
	<-sigchan

	// 5. Gracefully shutdown Fiber with a timeout
	serlog.Success("Shutting down the fiber server...")
	if serr := app.ShutdownWithTimeout(5 * time.Second); serr != nil {
		serlog.Error("Fiber shutdown error: " + color.Red(serr.Error()))
	}
}
