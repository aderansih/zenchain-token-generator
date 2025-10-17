import React, { useState, useEffect } from 'react';
import Web3 from 'web3';
import './App.css';

const CONTRACT_ADDRESS = '0x08E8363945631989785bFC8D63D9443E7dae8242'; // Ganti dengan alamat Remix
const ABI = [
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "name",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "symbol",
				"type": "string"
			},
			{
				"internalType": "uint256",
				"name": "initialSupply",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "cap",
				"type": "uint256"
			},
			{
				"internalType": "bool",
				"name": "mintable",
				"type": "bool"
			},
			{
				"internalType": "bool",
				"name": "burnable",
				"type": "bool"
			},
			{
				"internalType": "bool",
				"name": "pausable",
				"type": "bool"
			},
			{
				"internalType": "uint256",
				"name": "taxPercentage",
				"type": "uint256"
			}
		],
		"name": "createAdvancedToken",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "tokenAddress",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "string",
				"name": "name",
				"type": "string"
			},
			{
				"indexed": false,
				"internalType": "string",
				"name": "symbol",
				"type": "string"
			},
			{
				"indexed": false,
				"internalType": "address",
				"name": "creator",
				"type": "address"
			}
		],
		"name": "TokenCreated",
		"type": "event"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "user",
				"type": "address"
			}
		],
		"name": "getUserTokens",
		"outputs": [
			{
				"internalType": "address[]",
				"name": "",
				"type": "address[]"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			},
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"name": "userTokens",
		"outputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	}
 ];
const ZENCHAIN_LOGO = 'https://pbs.twimg.com/profile_images/1828045721926295552/kto72DAJ.png';

function App() {
  const [web3, setWeb3] = useState(null);
  const [account, setAccount] = useState('');
  const [contract, setContract] = useState(null);
  const [name, setName] = useState('');
  const [symbol, setSymbol] = useState('');
  const [supply, setSupply] = useState('');
  const [cap, setCap] = useState('');
  const [taxPercentage, setTaxPercentage] = useState('');
  const [mintable, setMintable] = useState(false);
  const [burnable, setBurnable] = useState(false);
  const [pausable, setPausable] = useState(false);
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const init = async () => {
      if (window.ethereum) {
        const web3Instance = new Web3(window.ethereum);
        setWeb3(web3Instance);
        const chainId = await web3Instance.eth.getChainId();
        if (chainId !== 8408) {
          alert('Please switch to Zenchain Testnet (Chain ID: 8408)');
          return;
        }
      } else {
        alert('MetaMask is required!');
      }
    };
    init();
  }, []);

  const connectWallet = async () => {
    try {
      setError('');
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setAccount(accounts[0]);
      const contractInstance = new web3.eth.Contract(ABI, CONTRACT_ADDRESS);
      setContract(contractInstance);
      loadTokens(contractInstance, accounts[0]);
    } catch (err) {
      setError('Connection failed: ' + err.message);
    }
  };

  const disconnectWallet = () => {
    setAccount('');
    setContract(null);
    setTokens([]);
    setTxHash('');
    setError('');
  };

  const loadTokens = async (contractInst, userAddr) => {
    try {
      const userTokens = await contractInst.methods.getUserTokens(userAddr).call();
      setTokens(userTokens);
    } catch (err) {
      setError('Failed to load tokens: ' + err.message);
    }
  };

  const createToken = async () => {
    if (!contract || !name || !symbol || !supply) {
      setError('Please fill required fields: Name, Symbol, Supply');
      return;
    }
    setLoading(true);
    setError('');
    setTxHash('');
    try {
      const tx = await contract.methods.createAdvancedToken(
        name, symbol, parseInt(supply), parseInt(cap) || 0, mintable, burnable, pausable, parseInt(taxPercentage) || 0
      ).send({ from: account });
      setTxHash(tx.transactionHash);
      loadTokens(contract, account);
      setName(''); setSymbol(''); setSupply(''); setCap(''); setTaxPercentage('');
      setMintable(false); setBurnable(false); setPausable(false);
    } catch (err) {
      setError('Transaction failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <div className="card">
        <header className="header-section">
          <img src={ZENCHAIN_LOGO} alt="Zenchain Logo" className="logo" />
          <h1 className="title">Zenchain Token Generator</h1>
          <p className="subtitle">Create custom ERC20 tokens on Zenchain Testnet</p>
        </header>

        {error && <div className="error-message">{error}</div>}

        {!account ? (
          <section className="wallet-section">
            <button className="btn connect-btn" onClick={connectWallet} disabled={loading}>
              {loading ? 'Connecting...' : 'Connect MetaMask'}
            </button>
          </section>
        ) : (
          <>
            <section className="wallet-section">
              <div className="wallet-info">
                <span className="wallet-address">Connected: {account.slice(0, 6)}...{account.slice(-4)}</span>
                <button className="disconnect-btn" onClick={disconnectWallet}>Disconnect</button>
              </div>
            </section>

            <section className="form-section">
              <h2 className="section-title">Token Details</h2>
              <div className="form-group">
                <label className="input-label">Name</label>
                <input className="input-field" placeholder="e.g., MyToken" value={name} onChange={e => setName(e.target.value)} />
                
                <label className="input-label">Symbol</label>
                <input className="input-field" placeholder="e.g., MTK" value={symbol} onChange={e => setSymbol(e.target.value)} />
                
                <label className="input-label">Initial Supply</label>
                <input className="input-field" type="number" placeholder="e.g., 1000000" value={supply} onChange={e => setSupply(e.target.value)} />
              </div>
            </section>

            <section className="advanced-section">
              <h2 className="section-title">Advanced Features</h2>
              <div className="form-group">
                <label className="input-label">Supply Cap (optional, 0 for uncapped)</label>
                <input className="input-field" type="number" placeholder="e.g., 10000000" value={cap} onChange={e => setCap(e.target.value)} />
                
                <label className="input-label">Transfer Tax % (optional, 0 for none)</label>
                <input className="input-field" type="number" placeholder="e.g., 5" value={taxPercentage} onChange={e => setTaxPercentage(e.target.value)} />
              </div>
              <div className="checkbox-group">
                <label className="checkbox-label">
                  <input type="checkbox" checked={mintable} onChange={e => setMintable(e.target.checked)} />
                  Mintable (allow additional minting)
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" checked={burnable} onChange={e => setBurnable(e.target.checked)} />
                  Burnable (allow token burning)
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" checked={pausable} onChange={e => setPausable(e.target.checked)} />
                  Pausable (allow pausing transfers)
                </label>
              </div>
            </section>

            <section className="action-section">
              <button className="btn create-btn" onClick={createToken} disabled={loading}>
                {loading ? (
                  <>
                    <span className="loading-spinner"></span> Generating...
                  </>
                ) : (
                  'Generate Token'
                )}
              </button>
              {txHash && (
                <div className="tx-detail">
                  Token created! <a href={`https://zentrace.io/tx/${txHash}`} target="_blank" rel="noopener noreferrer">View Transaction</a>
                </div>
              )}
            </section>

            <section className="tokens-section">
              <h2 className="section-title">Your Tokens ({tokens.length})</h2>
              {tokens.length === 0 ? (
                <p className="no-items">No tokens yet. Create one above!</p>
              ) : (
                <ul className="token-list">
                  {tokens.map((token, i) => (
                    <li key={i} className="token-item">
                      <a href={`https://zentrace.io/address/${token}`} target="_blank" rel="noopener noreferrer">
                        {token.slice(0, 6)}...{token.slice(-4)}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
