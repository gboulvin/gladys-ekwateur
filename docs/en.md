# ekWateur

Consumption and prices from the supplier ekWateur

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **ekWateur** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab and fill in the e-mail and the password of your ekWateur customer account. The API address and the refresh interval (one hour minimum, six hours by default) rarely need changing. Use **Test the connection** to check the account: the integration only reads data, and the password stays in your Gladys.

## Usage

Each contract (electricity, gas) becomes a device with three values: consumption (kWh index), price per kWh and monthly subscription. Click **Add** in the discovery tab, then use them on dashboards and in scenes. The integration works for ekWateur customers in France only.

## Scenes and dashboards

- **Triggers**: _New reading_ (the consumption of a contract changed) and _Price changed_ (variables: energy, new and previous price).
- **Action**: _Refresh ekWateur data_ reads the account now and returns the number of contracts and the electricity price.
- **Widget**: _Energy summary_ shows the consumption and price of each contract, with a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-ekwateur/issues).
