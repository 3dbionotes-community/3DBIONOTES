class Covid19Controller < WebserverController
  layout 'webserver'

  def index
    @twitter_buttons = [:covidstructhub]
  end
end
