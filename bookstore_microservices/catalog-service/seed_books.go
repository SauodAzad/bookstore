package main

import (
  "context"
  "log"
  "time"
  "go.mongodb.org/mongo-driver/bson"
  "go.mongodb.org/mongo-driver/mongo"
  "go.mongodb.org/mongo-driver/mongo/options"
)

func main() {
  ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
  defer cancel()
  client, err := mongo.Connect(ctx, options.Client().ApplyURI("mongodb://mongo:27017"))
  if err != nil { log.Fatal(err) }
  coll := client.Database("bookstore").Collection("books")
  coll.InsertOne(ctx, bson.M{"title":"Seed Book 1","author":"Author S","price":12.5,"available":true})
  coll.InsertOne(ctx, bson.M{"title":"Seed Book 2","author":"Author T","price":8.99,"available":true})
  log.Println("seeded books")
}
